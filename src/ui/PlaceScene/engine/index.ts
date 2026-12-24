// Moteur de la scène (015, R1 et R10) : seul fichier qui importe three, chargé par `import()`.
// Il dessine un `SceneModel` ; il ne connaît ni les candidats, ni les textes, ni les tokens.
import {
  AmbientLight,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  RingGeometry,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import { canRotate, FIELD_OF_VIEW, fitDistance, insetsOf } from '../layout';
import { CLICK_SLOP, pickTarget } from '../pick';
import { FULL_QUALITY, nextQuality, QUALITY_WINDOW, type Quality } from '../quality';
import type { PointRef, Project, SceneGuide, SceneHandle, SceneLevel, SceneModel, SceneOptions, ScenePoint, Vec3 } from '../types';

const HOME = { azimuth: 0.62, elevation: 0.34 };
const ELEVATION = { min: -0.25, max: 1.5 };
/** Un appui sur un bouton : un sujet sur dix-huit environ. */
const STEP = 0.35;
/** Radians par pixel glissé. */
const DRAG = { azimuth: 0.007, elevation: 0.005 };
/** Vitesse des transitions : part restante divisée par e toutes les 1/EASE secondes. */
const EASE = 6;
const SETTLED = 1e-3;
/** Mouvement d'ambiance, sans action du répondant : 5 s au plus, puis la scène s'immobilise (WCAG 2.2.2). */
const AMBIENT_SECONDS = 5;
const AMBIENT_TURN = 0.05;

const SIZE = { point: 0.075, best: 0.14, trace: 0.032, gap: 0.014 };
/** Vues croisées : un seul point par candidat, donc plus gros ; losange du répondant, plus haut que large. */
const CROSS_SIZE = { point: 0.12, best: 0.2, you: { width: 0.17, height: 0.23 } };
/** Part de la couleur gardée par un point atténué, le reste venant du fond : opaque, donc sans tri. */
const DIMMED = { point: 0.4, best: 0.8, cross: 0.85, unranked: 0.4 };
const OPACITY = { edge: 0.95, boundary: 0.6, ring: 0.14, floor: 0.09, axis: 0.28, priorityAxis: 0.9, panel: 0.3, particle: 0.55 };
const GUIDE_OPACITY: Record<SceneGuide['tone'], number> = { priority: 0.9, subject: 0.6, middle: 0.4, frame: 0.18, drop: 0.25, you: 0.7 };
const PARTICLES = { priority: 40, other: 6, size: 0.09 };
/** Contour du point survolé, en parts de son rayon : le point lui-même ne change pas de taille (FR-007). */
const HOVER_RING = { inner: 1.15, outer: 1.6 };
const RINGS = [0.25, 0.5, 0.75];

const UP = new Vector3(0, 1, 0);
const vector = (p: Vec3) => new Vector3(p.x, p.y, p.z);

type Movable = { position: Vector3; to: Vector3; size: number; toSize: number; color: Color; toColor: Color; point: ScenePoint };
type Trace = { group: Group; level: SceneLevel; y: number; opacity: number; toOpacity: number; line: MeshLambertMaterial; edge: LineBasicMaterial; faint: LineBasicMaterial; floor: MeshBasicMaterial };

/** Libère tout ce qu'un objet et ses enfants gardent en mémoire graphique, une seule fois chacun. */
function release(root: Object3D) {
  const used = new Set<{ dispose(): void }>();
  root.traverse((object) => {
    const { geometry, material } = object as Partial<Mesh>;
    if (geometry) used.add(geometry);
    for (const m of ([] as (Material | undefined)[]).concat(material)) if (m) used.add(m);
    if (object instanceof InstancedMesh) used.add(object);
  });
  used.forEach((item) => item.dispose());
  root.removeFromParent();
}

/** Disque adouci, en transparence seule : la couleur vient du sujet. */
function discTexture(): DataTexture {
  const n = 32;
  const data = new Uint8Array(n * n * 4).fill(255);
  for (let i = 0; i < n * n; i++) {
    const r = Math.hypot((i % n) - (n - 1) / 2, Math.floor(i / n) - (n - 1) / 2) / (n / 2);
    data[i * 4 + 3] = 255 * Math.max(0, 1 - r) ** 1.5;
  }
  const texture = new DataTexture(data, n, n);
  texture.needsUpdate = true;
  return texture;
}

export function createScene(canvas: HTMLCanvasElement, options: SceneOptions): SceneHandle {
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!context) throw new Error('WebGL 2 indisponible');
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 400);
  // Éclairage blanc : de face, un point a exactement la couleur de son token ; ses bords sont plus sombres.
  const sun = new DirectionalLight();
  sun.intensity = 0.45 * Math.PI;
  const ambient = new AmbientLight();
  ambient.intensity = 0.55 * Math.PI;
  scene.add(ambient, sun, sun.target);
  const disc = discTexture();

  let colors = options.colors;
  let reduced = options.reducedMotion;
  let model: SceneModel | null = null;
  let quality: Quality = FULL_QUALITY;
  let active = false;
  let disposed = false;
  let size = { width: 0, height: 0 };
  let frame = 0;
  let last = 0;
  let durations: number[] = [];
  let ambientLeft = AMBIENT_SECONDS;
  /** Rotation d'ambiance : jusqu'à la première action seulement. */
  let turning = true;
  const now = { ...HOME };
  const target = { ...HOME };
  /** Rapport à la distance cadrée et décalage du centre, ramenés en douceur à 1 et à 0 d'une vue à l'autre. */
  let zoom = 1;
  const shift = { x: 0, y: 0 };

  // ── Points : un seul maillage instancié, 306 au plus.
  const sphere = new SphereGeometry(1, 20, 14);
  const pointMaterial = new MeshLambertMaterial();
  let points = new Map<string, Movable>();
  let pointMesh: InstancedMesh | null = null;

  const pointColor = (p: ScenePoint) => {
    if (p.slot !== null) return new Color(colors.series[p.slot]);
    const share = model?.kind === 'column' ? (p.best ? DIMMED.best : DIMMED.point) : p.unranked && !p.best ? DIMMED.unranked : DIMMED.cross;
    return new Color(colors.surface).lerp(new Color(colors.fgMuted), share);
  };

  function setPoints(next: readonly ScenePoint[], instant: boolean) {
    const kept = new Map<string, Movable>();
    const sizes = model!.kind === 'column' ? SIZE : CROSS_SIZE;
    // D'une vue à l'autre, un point sans équivalent part d'un point du même candidat.
    const ofCandidate = new Map([...points.values()].map((p) => [p.point.candidateId, p]));
    const start = (point: ScenePoint, key: string): Movable | undefined => {
      const same = points.get(key);
      if (same) return same;
      const near = ofCandidate.get(point.candidateId);
      return near && { ...near, position: near.position.clone(), color: near.color.clone() };
    };
    for (const point of next) {
      const key = `${point.candidateId}/${point.axisKey}`;
      const old = start(point, key);
      const to = vector(point.at);
      const toColor = pointColor(point);
      const toSize = point.best ? sizes.best : sizes.point;
      kept.set(key, {
        point,
        to,
        toSize,
        toColor,
        position: instant || !old ? to.clone() : old.position,
        size: instant ? toSize : (old?.size ?? 0),
        color: instant || !old ? toColor.clone() : old.color,
      });
    }
    // Les autres points rétrécissent sur place, puis sont oubliés.
    if (!instant) for (const [key, old] of points) if (!kept.has(key)) kept.set(key, { ...old, to: old.position, toSize: 0 });
    points = kept;
    if (!pointMesh || pointMesh.instanceMatrix.count < kept.size) {
      pointMesh?.removeFromParent();
      pointMesh?.dispose();
      pointMesh = new InstancedMesh(sphere, pointMaterial, Math.max(1, kept.size));
      pointMesh.frustumCulled = false;
      scene.add(pointMesh);
    }
  }

  const helper = new Object3D();
  function drawPoints(k: number): boolean {
    let moving = false;
    let i = 0;
    for (const [key, p] of points) {
      if (p.toSize === 0 && p.size < SETTLED * 5) {
        points.delete(key);
        continue;
      }
      p.position.lerp(p.to, k);
      p.size += (p.toSize - p.size) * k;
      p.color.lerp(p.toColor, k);
      moving ||= p.position.distanceTo(p.to) > SETTLED || Math.abs(p.toSize - p.size) > SETTLED || Math.abs(p.color.r - p.toColor.r) + Math.abs(p.color.g - p.toColor.g) + Math.abs(p.color.b - p.toColor.b) > SETTLED * 5;
      helper.position.copy(p.position);
      helper.scale.setScalar(p.size);
      helper.updateMatrix();
      pointMesh!.setMatrixAt(i, helper.matrix);
      pointMesh!.setColorAt(i, p.color);
      i += 1;
    }
    if (pointMesh) {
      pointMesh.count = i;
      pointMesh.instanceMatrix.needsUpdate = true;
      if (pointMesh.instanceColor) pointMesh.instanceColor.needsUpdate = true;
    }
    return moving;
  }

  // ── Losange du répondant : plat, toujours de face, jamais caché par un point (FR-016).
  const youMaterial = new MeshBasicMaterial({ depthTest: false, transparent: true });
  const you = new Mesh(new BufferGeometry().setFromPoints([[0, 1], [-1, 0], [0, -1], [0, 1], [0, -1], [1, 0]].map(([x, y]) => new Vector3(x, y, 0))), youMaterial);
  you.renderOrder = 1;
  you.visible = false;
  let youTo: Vector3 | null = null;
  scene.add(you);

  function setYou(at: Vec3 | null, instant: boolean) {
    youTo = at && vector(at);
    if (youTo && (instant || !you.visible)) you.position.copy(youTo);
    you.visible = youTo !== null;
  }

  function drawYou(k: number): boolean {
    if (!youTo) return false;
    you.position.lerp(youTo, k);
    you.quaternion.copy(camera.quaternion);
    you.scale.set(CROSS_SIZE.you.width, CROSS_SIZE.you.height, 1);
    return you.position.distanceTo(youTo) > SETTLED;
  }

  // ── Contour du point survolé : de face, à la place exacte du point.
  const ringMaterial = new MeshBasicMaterial({ depthTest: false, transparent: true });
  const ring = new Mesh(new RingGeometry(HOVER_RING.inner, HOVER_RING.outer, 32), ringMaterial);
  ring.renderOrder = 2;
  ring.visible = false;
  let hovered: PointRef | null = null;
  scene.add(ring);

  function drawRing() {
    const point = hovered && points.get(`${hovered.candidateId}/${hovered.axisKey}`);
    ring.visible = Boolean(point) && point!.toSize > 0;
    if (!point) return;
    ring.position.copy(point.position);
    ring.quaternion.copy(camera.quaternion);
    ring.scale.setScalar(point.size);
  }

  // ── Étages affichés : tracé, plan et liseré, qui apparaissent et disparaissent en fondu.
  let traces: Trace[] = [];
  const rimAt = (scale: number) => new BufferGeometry().setFromPoints(model!.axes.map((a) => new Vector3(a.foot.x * scale, 0, a.foot.z * scale)));

  function traceOf(level: SceneLevel): Trace {
    const group = new Group();
    const line = new MeshLambertMaterial({ transparent: true });
    const edge = new LineBasicMaterial({ transparent: true, depthWrite: false });
    const faint = new LineBasicMaterial({ transparent: true, depthWrite: false });
    const floor = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide });
    const tubes = new InstancedMesh(new CylinderGeometry(1, 1, 1, 8), line, Math.max(1, level.dashes.length));
    tubes.count = level.dashes.length;
    tubes.frustumCulled = false;
    level.dashes.forEach((dash, i) => {
      // Tracé posé dans son plan : l'étage porte la hauteur.
      const from = vector(dash.from).setY(0);
      const along = vector(dash.to).setY(0).sub(from);
      const length = Math.max(along.length(), 1e-4);
      const radius = dash.thin ? SIZE.gap : SIZE.trace;
      helper.position.copy(from).addScaledVector(along, 0.5);
      helper.quaternion.copy(new Quaternion().setFromUnitVectors(UP, along.normalize()));
      helper.scale.set(radius, length, radius);
      helper.updateMatrix();
      tubes.setMatrixAt(i, helper.matrix);
    });
    helper.quaternion.identity();
    const plane = new BufferGeometry();
    const rim = model!.axes.map((a) => new Vector3(a.foot.x, 0, a.foot.z));
    plane.setFromPoints(rim.flatMap((p, i) => [new Vector3(), p, rim[(i + 1) % rim.length]!]));
    group.add(tubes, new LineLoop(rimAt(1), edge), ...RINGS.map((r) => new LineLoop(rimAt(r), faint)), new Mesh(plane, floor));
    group.position.y = level.y;
    scene.add(group);
    return { group, level, y: level.y, opacity: 0, toOpacity: 1, line, edge, faint, floor };
  }

  function paintTrace(t: Trace) {
    t.line.color.set(colors.series[t.level.slot]);
    t.edge.color.set(colors.you);
    t.faint.color.set(colors.fg);
    t.floor.color.set(colors.fg);
  }

  function setTraces(levels: readonly SceneLevel[], instant: boolean) {
    const same = (t: Trace, l: SceneLevel) => t.level.candidateId === l.candidateId && t.level.slot === l.slot && JSON.stringify(t.level.dashes) === JSON.stringify(l.dashes);
    for (const t of traces) t.toOpacity = levels.some((l) => same(t, l)) ? 1 : 0;
    for (const level of levels) {
      if (traces.some((t) => same(t, level))) continue;
      const trace = traceOf(level);
      paintTrace(trace);
      traces.push(trace);
    }
    if (instant) for (const t of traces) t.opacity = t.toOpacity;
  }

  function drawTraces(k: number): boolean {
    let moving = false;
    for (const t of traces) {
      t.opacity += (t.toOpacity - t.opacity) * k;
      if (Math.abs(t.toOpacity - t.opacity) > SETTLED * 5) moving = true;
      else t.opacity = t.toOpacity;
      t.line.opacity = t.opacity;
      t.edge.opacity = t.opacity * OPACITY.edge;
      t.faint.opacity = t.opacity * OPACITY.ring;
      t.floor.opacity = t.opacity * OPACITY.floor * 0.5;
      // Un tracé en fondu ne doit pas cacher les points derrière lui.
      t.line.depthWrite = t.opacity === 1;
    }
    for (const t of traces) if (t.opacity === 0 && t.toOpacity === 0) release(t.group);
    traces = traces.filter((t) => t.opacity > 0 || t.toOpacity > 0);
    return moving;
  }

  // ── Décor : rayons des sujets, bord de la colonne, particules. Refait avec les axes ou les couleurs.
  let decor: Group | null = null;
  /** Fondu du décor d'une nouvelle vue croisée : 0 à 1. */
  let shownDecor = 1;
  let drift: { cloud: Points; speed: Float32Array; half: number } | null = null;

  function buildDecor() {
    if (decor) release(decor);
    decor = new Group();
    drift = null;
    if (model!.kind !== 'column') {
      const tones = { priority: colors.accent, subject: colors.fg, middle: colors.fg, frame: colors.fg, drop: colors.fg, you: colors.you };
      for (const tone of Object.keys(tones) as SceneGuide['tone'][]) {
        const own = model!.guides.filter((g) => g.tone === tone);
        if (own.length === 0) continue;
        const material = new LineBasicMaterial({ color: tones[tone], transparent: true, depthWrite: false, opacity: GUIDE_OPACITY[tone] * shownDecor });
        material.userData['opacity'] = GUIDE_OPACITY[tone];
        decor.add(new LineSegments(new BufferGeometry().setFromPoints(own.flatMap((g) => [vector(g.from), vector(g.to)])), material));
      }
      scene.add(decor);
      return;
    }
    const { axes, height, radius } = model!;
    const half = height / 2;
    const accent = new Color(colors.accent);
    const fg = new Color(colors.fg);
    for (const priority of [false, true]) {
      const own = axes.filter((a) => a.priority === priority);
      const color = priority ? accent : fg;
      const center = (y: number) => new Vector3(0, y, 0);
      const lines = own.flatMap((a) => [vector(a.foot), vector(a.head), center(-half), vector(a.foot)]);
      decor.add(new LineSegments(new BufferGeometry().setFromPoints(lines), new LineBasicMaterial({ color, transparent: true, depthWrite: false, opacity: priority ? OPACITY.priorityAxis : OPACITY.axis })));
      if (!priority || own.length === 0) continue;
      // Voile vertical d'un sujet clé, plus dense vers le bord.
      const panel = new BufferGeometry().setFromPoints(own.flatMap((a) => [center(-half), vector(a.foot), vector(a.head), center(-half), vector(a.head), center(half)]));
      const alpha = [0, 1, 1, 0, 1, 0];
      panel.setAttribute('color', new Float32BufferAttribute(own.flatMap(() => alpha.flatMap((a) => [1, 1, 1, a])), 4));
      decor.add(new Mesh(panel, new MeshBasicMaterial({ color, vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, opacity: OPACITY.panel })));
    }
    const loopAt = (y: number, scale: number, material: LineBasicMaterial) => {
      const loop = new LineLoop(rimAt(scale), material);
      loop.position.y = y;
      return loop;
    };
    const boundary = new LineBasicMaterial({ color: colors.you, transparent: true, depthWrite: false, opacity: OPACITY.boundary });
    const faint = new LineBasicMaterial({ color: fg, transparent: true, depthWrite: false, opacity: OPACITY.ring });
    decor.add(loopAt(-half, 1, boundary), loopAt(half, 1, boundary), ...RINGS.map((r) => loopAt(-half, r, faint)));

    if (quality.particles && !reduced) {
      // Suite pseudo-aléatoire fixe : la même scène à chaque visite.
      let seed = 77;
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const at: number[] = [];
      const tint: number[] = [];
      const speed: number[] = [];
      for (const a of axes) {
        for (let i = 0; i < (a.priority ? PARTICLES.priority : PARTICLES.other); i++) {
          const r = Math.sqrt(random());
          at.push(a.foot.x * r + (random() - 0.5) * 0.02 * radius, (random() - 0.5) * height, a.foot.z * r + (random() - 0.5) * 0.02 * radius);
          tint.push(...(a.priority ? accent : fg).toArray());
          speed.push(0.05 + random() * 0.2);
        }
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(at, 3));
      geometry.setAttribute('color', new Float32BufferAttribute(tint, 3));
      const cloud = new Points(geometry, new PointsMaterial({ size: PARTICLES.size, map: disc, vertexColors: true, transparent: true, depthWrite: false, opacity: OPACITY.particle }));
      cloud.frustumCulled = false;
      decor.add(cloud);
      drift = { cloud, speed: new Float32Array(speed), half };
    }
    scene.add(decor);
  }

  function fadeDecor(k: number): boolean {
    if (shownDecor === 1) return false;
    shownDecor += (1 - shownDecor) * k;
    if (1 - shownDecor < SETTLED * 5) shownDecor = 1;
    if (model!.kind !== 'column')
      for (const child of decor!.children) {
        const { material } = child as LineSegments<BufferGeometry, LineBasicMaterial>;
        material.opacity = (material.userData['opacity'] as number) * shownDecor;
      }
    return shownDecor < 1;
  }

  function moveParticles(dt: number) {
    if (!drift) return;
    const position = drift.cloud.geometry.getAttribute('position');
    // Arrêt progressif sur la dernière seconde.
    const pace = dt * Math.min(1, Math.max(0, ambientLeft));
    for (let i = 0; i < position.count; i++) {
      const y = position.getY(i) + drift.speed[i]! * pace;
      position.setY(i, y > drift.half ? y - 2 * drift.half : y);
    }
    position.needsUpdate = true;
  }

  // ── Rendu : une image à la demande, puis d'autres seulement tant que quelque chose bouge.
  const projected = new Vector3();
  const project: Project = (p) => {
    projected.set(p.x, p.y, p.z).project(camera);
    return { x: (projected.x * 0.5 + 0.5) * size.width, y: (-projected.y * 0.5 + 0.5) * size.height };
  };

  const applyDensity = () => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.density));

  function render(dt: number): boolean {
    const k = reduced ? 1 : 1 - Math.exp(-dt * EASE);
    now.azimuth += (target.azimuth - now.azimuth) * k;
    now.elevation += (target.elevation - now.elevation) * k;
    const turned = Math.abs(target.azimuth - now.azimuth) + Math.abs(target.elevation - now.elevation) > SETTLED;
    const moved = drawPoints(k);
    const faded = [drawTraces(k), fadeDecor(k)].some(Boolean);
    // Dessin centré dans ce que les textes laissent libre.
    const insets = insetsOf(model!, size.width);
    const to = { x: (insets.left - insets.right) / 2, y: (insets.top - insets.bottom) / 2 };
    shift.x += (to.x - shift.x) * k;
    shift.y += (to.y - shift.y) * k;
    zoom += (1 - zoom) * k;
    const framed = Math.abs(1 - zoom) > SETTLED || Math.abs(to.x - shift.x) + Math.abs(to.y - shift.y) > 0.1;
    if (!framed) {
      Object.assign(shift, to);
      zoom = 1;
    }
    camera.setViewOffset(size.width, size.height, -shift.x, -shift.y, size.width, size.height);
    const distance = fitDistance(model!, now.elevation, size.width, size.height) * zoom;
    const flat = Math.cos(now.elevation) * distance;
    camera.position.set(flat * Math.sin(now.azimuth), Math.sin(now.elevation) * distance, flat * Math.cos(now.azimuth));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    sun.position.copy(camera.position);
    const slid = drawYou(k);
    drawRing();
    renderer.render(scene, camera);
    options.onFrame(project);
    return turned || moved || faded || framed || slid;
  }

  const drawable = () => !disposed && active && model !== null && size.width > 0 && size.height > 0;

  function measure(ms: number) {
    // Un onglet repris ou une première image après un arrêt ne dit rien de la vitesse de l'appareil.
    if (ms > 1000) return;
    durations.push(ms);
    if (durations.length < QUALITY_WINDOW) return;
    const next = nextQuality(quality, durations, window.devicePixelRatio || 1);
    durations = [];
    if (next === quality) return;
    const particles = next.particles !== quality.particles;
    quality = next;
    applyDensity();
    if (particles) buildDecor();
  }

  function tick(time: number) {
    frame = 0;
    if (!drawable()) return;
    const running = last > 0;
    if (running) measure(time - last);
    const elapsed = running ? (time - last) / 1000 : 1 / 60;
    const dt = Math.min(0.05, elapsed);
    const drifting = !reduced && ambientLeft > 0 && (drift !== null || (turning && canRotate(model!.kind)));
    if (drifting) {
      moveParticles(dt);
      if (turning && canRotate(model!.kind)) target.azimuth += AMBIENT_TURN * dt * Math.min(1, Math.max(0, ambientLeft));
      // Durée réelle, même si les images sont lentes.
      ambientLeft -= elapsed;
    }
    const moving = render(dt);
    if (moving || drifting) {
      last = time;
      frame = requestAnimationFrame(tick);
    } else last = 0;
  }

  /** Demande une image, si la scène est à l'écran et qu'aucune n'est déjà prévue. */
  function wake() {
    if (frame === 0 && drawable()) frame = requestAnimationFrame(tick);
  }

  /** Action du répondant : la rotation d'ambiance cesse pour de bon. */
  function act() {
    turning = false;
    wake();
  }

  /** Position de repos la plus proche en tournant : la vue de trois quarts, ou de face. */
  function goHome() {
    const home = canRotate(model!.kind) ? HOME : { azimuth: 0, elevation: 0 };
    target.azimuth = home.azimuth + Math.round((now.azimuth - home.azimuth) / (2 * Math.PI)) * 2 * Math.PI;
    target.elevation = home.elevation;
  }

  const clampElevation = (value: number) => Math.max(ELEVATION.min, Math.min(ELEVATION.max, value));

  // ── Gestes. `touch-action: pan-y` (hôte) : au doigt, un glissement vertical fait défiler la page et
  // le navigateur annule le geste ici ; seul l'horizontal tourne. À la souris, les deux tournent.
  let drag: { id: number; x: number; y: number } | null = null;
  /** Dernier appui, tant qu'il peut encore être un clic. */
  let press: { id: number; x: number; y: number } | null = null;

  /** Point visé : l'équivalent d'un lancer de rayon sur les points, avec une cible minimale à l'écran. */
  function pointUnder(e: MouseEvent): PointRef | null {
    if (!model || size.width === 0) return null;
    const box = canvas.getBoundingClientRect();
    const focal = size.height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    const seen = new Vector3();
    const targets = [...points.values()].flatMap((p) => {
      if (p.toSize === 0) return [];
      const depth = -seen.copy(p.position).applyMatrix4(camera.matrixWorldInverse).z;
      const { candidateId, axisKey } = p.point;
      return [{ item: { candidateId, axisKey }, ...project(p.position), radius: (p.size * focal) / depth, depth }];
    });
    return pickTarget(targets, { x: e.clientX - box.left, y: e.clientY - box.top });
  }

  function hover(next: PointRef | null) {
    if (next?.candidateId === hovered?.candidateId && next?.axisKey === hovered?.axisKey) return;
    hovered = next;
    options.onHover(next);
    wake();
  }

  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0 || !model) return;
    press = { id: e.pointerId, x: e.clientX, y: e.clientY };
    if (!canRotate(model.kind)) return;
    drag = { ...press };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (press?.id === e.pointerId && Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP) press = null;
    if (!drag && e.pointerType === 'mouse') hover(pointUnder(e));
    // Tant que l'appui peut être un clic, rien ne tourne.
    if (press || drag?.id !== e.pointerId || !canRotate(model!.kind)) return;
    hover(null);
    target.azimuth -= (e.clientX - drag.x) * DRAG.azimuth;
    if (e.pointerType !== 'touch') target.elevation = clampElevation(target.elevation + (e.clientY - drag.y) * DRAG.elevation);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    act();
  };
  const onUp = (e: PointerEvent) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  /** Geste repris par le navigateur, défilement compris : ni rotation, ni clic. */
  const onCancel = (e: PointerEvent) => {
    onUp(e);
    press = null;
  };
  // Au `click`, et non au relâchement : au doigt, la fiche ouverte plus tôt recevrait le clic qui suit.
  const onClick = (e: MouseEvent) => {
    if (!press) return;
    press = null;
    act();
    options.onPick(pointUnder(e));
  };
  const onLeave = () => hover(null);
  const onLost = () => options.onLost();
  const listeners = [
    ['pointerdown', onDown],
    ['pointermove', onMove],
    ['pointerup', onUp],
    ['pointercancel', onCancel],
    ['click', onClick],
    ['pointerleave', onLeave],
    ['webglcontextlost', onLost],
  ] as const;
  for (const [type, listener] of listeners) canvas.addEventListener(type, listener as EventListener);

  const observer = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (width === size.width && height === size.height) return;
    size = { width, height };
    if (width === 0 || height === 0) return;
    applyDensity();
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (model) {
      // Pas de glissement du cadre à un changement de taille.
      const insets = insetsOf(model, width);
      Object.assign(shift, { x: (insets.left - insets.right) / 2, y: (insets.top - insets.bottom) / 2 });
    }
    // Redimensionner efface le canevas : l'image est refaite avant l'affichage, sans attendre.
    if (drawable() && render(0)) wake();
  });
  observer.observe(canvas);

  return {
    setModel(next) {
      const first = model === null;
      const shape = (m: SceneModel) => JSON.stringify([m.axes, m.guides]);
      const reshaped = first || shape(model!) !== shape(next);
      const turned = first || model!.kind !== next.kind;
      const instant = first || reduced;
      if (!first && turned && size.width > 0) zoom = (fitDistance(model!, now.elevation, size.width, size.height) * zoom) / fitDistance(next, now.elevation, size.width, size.height);
      model = next;
      if (turned) {
        hover(null);
        goHome();
      }
      if (first) Object.assign(now, target);
      if (turned) shownDecor = instant ? 1 : 0;
      if (reshaped) buildDecor();
      setPoints(next.points, instant);
      setTraces(next.levels, instant);
      youMaterial.color.set(colors.you);
      ringMaterial.color.set(colors.fg);
      setYou(next.you, instant);
      if (first) wake();
      else act();
    },
    setColors(next) {
      colors = next;
      if (!model) return;
      buildDecor();
      youMaterial.color.set(colors.you);
      ringMaterial.color.set(colors.fg);
      for (const t of traces) paintTrace(t);
      for (const p of points.values()) p.color.copy((p.toColor = pointColor(p.point)));
      wake();
    },
    setReducedMotion(next) {
      if (next === reduced) return;
      reduced = next;
      if (model) buildDecor();
      wake();
    },
    rotate(direction) {
      if (!model || !canRotate(model.kind)) return;
      if (direction === 'left') target.azimuth += STEP;
      if (direction === 'right') target.azimuth -= STEP;
      if (direction === 'up') target.elevation = clampElevation(target.elevation - STEP);
      if (direction === 'down') target.elevation = clampElevation(target.elevation + STEP);
      act();
    },
    recenter() {
      if (!model) return;
      goHome();
      act();
    },
    setActive(next) {
      active = next;
      if (active) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        durations = [];
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      for (const [type, listener] of listeners) canvas.removeEventListener(type, listener as EventListener);
      release(scene);
      sphere.dispose();
      pointMaterial.dispose();
      disc.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
