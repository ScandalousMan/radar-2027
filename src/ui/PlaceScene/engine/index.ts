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
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import { FIELD_OF_VIEW, fitDistance, nameBand } from '../layout';
import { FULL_QUALITY, nextQuality, QUALITY_WINDOW, type Quality } from '../quality';
import type { Project, SceneHandle, SceneLevel, SceneModel, SceneOptions, ScenePoint, Vec3 } from '../types';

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
/** Part de la couleur gardée par un point atténué, le reste venant du fond : opaque, donc sans tri. */
const DIMMED = { point: 0.4, best: 0.8 };
const OPACITY = { edge: 0.95, boundary: 0.6, ring: 0.14, floor: 0.09, axis: 0.28, priorityAxis: 0.9, panel: 0.3, particle: 0.55 };
const PARTICLES = { priority: 40, other: 6, size: 0.09 };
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

  // ── Points : un seul maillage instancié, 306 au plus.
  const sphere = new SphereGeometry(1, 20, 14);
  const pointMaterial = new MeshLambertMaterial();
  let points = new Map<string, Movable>();
  let pointMesh: InstancedMesh | null = null;

  const pointColor = (p: ScenePoint) =>
    p.slot !== null ? new Color(colors.series[p.slot]) : new Color(colors.surface).lerp(new Color(colors.fgMuted), p.best ? DIMMED.best : DIMMED.point);

  function setPoints(next: readonly ScenePoint[], instant: boolean) {
    const kept = new Map<string, Movable>();
    for (const point of next) {
      const key = `${point.candidateId}/${point.axisKey}`;
      const old = points.get(key);
      const to = vector(point.at);
      const toColor = pointColor(point);
      const toSize = point.best ? SIZE.best : SIZE.point;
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
    points = kept;
    if (!pointMesh || pointMesh.instanceMatrix.count < kept.size) {
      pointMesh?.removeFromParent();
      pointMesh?.dispose();
      pointMesh = new InstancedMesh(sphere, pointMaterial, Math.max(1, kept.size));
      pointMesh.frustumCulled = false;
      scene.add(pointMesh);
    }
    pointMesh.count = kept.size;
  }

  const helper = new Object3D();
  function drawPoints(k: number): boolean {
    let moving = false;
    let i = 0;
    for (const p of points.values()) {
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
      pointMesh.instanceMatrix.needsUpdate = true;
      if (pointMesh.instanceColor) pointMesh.instanceColor.needsUpdate = true;
    }
    return moving;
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
  let drift: { cloud: Points; speed: Float32Array; half: number } | null = null;

  function buildDecor() {
    if (decor) release(decor);
    decor = new Group();
    drift = null;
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
    const ring = (y: number, scale: number, material: LineBasicMaterial) => {
      const loop = new LineLoop(rimAt(scale), material);
      loop.position.y = y;
      return loop;
    };
    const boundary = new LineBasicMaterial({ color: colors.you, transparent: true, depthWrite: false, opacity: OPACITY.boundary });
    const faint = new LineBasicMaterial({ color: fg, transparent: true, depthWrite: false, opacity: OPACITY.ring });
    decor.add(ring(-half, 1, boundary), ring(half, 1, boundary), ...RINGS.map((r) => ring(-half, r, faint)));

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
    const faded = drawTraces(k);
    const distance = fitDistance(model!, now.elevation, size.width, size.height);
    const flat = Math.cos(now.elevation) * distance;
    camera.position.set(flat * Math.sin(now.azimuth), Math.sin(now.elevation) * distance, flat * Math.cos(now.azimuth));
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    sun.position.copy(camera.position);
    renderer.render(scene, camera);
    options.onFrame(project);
    return turned || moved || faded;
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
    const drifting = !reduced && ambientLeft > 0;
    if (drifting) {
      moveParticles(dt);
      if (turning) target.azimuth += AMBIENT_TURN * dt * Math.min(1, Math.max(0, ambientLeft));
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

  const clampElevation = (value: number) => Math.max(ELEVATION.min, Math.min(ELEVATION.max, value));

  // ── Gestes. `touch-action: pan-y` (hôte) : au doigt, un glissement vertical fait défiler la page et
  // le navigateur annule le geste ici ; seul l'horizontal tourne. À la souris, les deux tournent.
  let drag: { id: number; x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (drag?.id !== e.pointerId) return;
    target.azimuth -= (e.clientX - drag.x) * DRAG.azimuth;
    if (e.pointerType !== 'touch') target.elevation = clampElevation(target.elevation + (e.clientY - drag.y) * DRAG.elevation);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    act();
  };
  const onUp = (e: PointerEvent) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  const onLost = () => options.onLost();
  const listeners = [
    ['pointerdown', onDown],
    ['pointermove', onMove],
    ['pointerup', onUp],
    ['pointercancel', onUp],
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
    // Colonne centrée sous la bande des noms, quand il y en a une.
    camera.setViewOffset(width, height, 0, -nameBand(width) / 2, width, height);
    // Redimensionner efface le canevas : l'image est refaite avant l'affichage, sans attendre.
    if (drawable() && render(0)) wake();
  });
  observer.observe(canvas);

  return {
    setModel(next) {
      const first = model === null;
      const reshaped = first || JSON.stringify(model!.axes) !== JSON.stringify(next.axes);
      model = next;
      if (reshaped) buildDecor();
      const instant = first || reduced;
      setPoints(next.points, instant);
      setTraces(next.levels, instant);
      if (first) wake();
      else act();
    },
    setColors(next) {
      colors = next;
      if (!model) return;
      buildDecor();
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
      if (direction === 'left') target.azimuth += STEP;
      if (direction === 'right') target.azimuth -= STEP;
      if (direction === 'up') target.elevation = clampElevation(target.elevation - STEP);
      if (direction === 'down') target.elevation = clampElevation(target.elevation + STEP);
      act();
    },
    recenter() {
      // Au plus court : le tour complet le plus proche de la position actuelle.
      target.azimuth = HOME.azimuth + Math.round((now.azimuth - HOME.azimuth) / (2 * Math.PI)) * 2 * Math.PI;
      target.elevation = HOME.elevation;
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
