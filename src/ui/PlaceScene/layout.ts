// Disposition pure de la scène (015, FR-004 à FR-007, FR-013 à FR-016) : `PlaceView`, sélection et
// `CrossView` → `SceneModel`. Accords et positions sont placés tels quels ; ni three.js ni formule ici.
import type { CrossView, PlaceSelection, PlaceView } from '@/lib/results/types';
import { GAP_DASH, pointAt, segmentsOf, SERIES_DASH } from '../RadarChart/geometry';
import type { SceneDash, SceneGuide, SceneModel, ScenePoint, Vec3 } from './types';

export const COLUMN_RADIUS = 5;
/** Écart entre deux étages. */
export const LEVEL_STEP = 0.52;
/** Espace laissé au-dessus du premier étage et sous le dernier. */
const COLUMN_MARGIN = 0.65;
/** Motifs du radar, donnés en pixels pour un rayon de 165 : ramenés au rayon de la colonne, un peu élargis. */
const DASH_SCALE = (COLUMN_RADIUS / 165) * 1.5;

const ORIGIN = { x: 0, y: 0 };

/** Point de l'axe `index` à `agreement` % du rayon, même ordre et même angle que le radar. */
export function columnPoint(index: number, count: number, agreement: number, y: number): Vec3 {
  const flat = pointAt(index, count, agreement, COLUMN_RADIUS, ORIGIN);
  return { x: flat.x, y, z: flat.y };
}

/** Découpe un segment selon un motif `trait blanc trait blanc…` ; sans motif, un seul trait. */
export function dashesOf(from: Vec3, to: Vec3, pattern: string | undefined): readonly { from: Vec3; to: Vec3 }[] {
  if (pattern === undefined) return [{ from, to }];
  const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
  const steps = pattern.split(' ').map((n) => Number(n) * DASH_SCALE);
  const at = (d: number): Vec3 => {
    const t = d / length;
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, z: from.z + (to.z - from.z) * t };
  };
  const dashes: { from: Vec3; to: Vec3 }[] = [];
  for (let start = 0, i = 0; start < length; start += steps[i % steps.length]!, i++) {
    if (i % 2 === 0) dashes.push({ from: at(start), to: at(Math.min(length, start + steps[i % steps.length]!)) });
  }
  return dashes;
}

/** Colonne : un étage par classé, le premier en haut ; un rayon par axe du radar. */
export function columnModel(view: PlaceView, shown: PlaceSelection['shown']): SceneModel {
  const ranked = view.candidates.filter((c) => c.rank !== null);
  const count = view.axes.length;
  const span = LEVEL_STEP * (ranked.length - 1);
  const height = span + 2 * COLUMN_MARGIN;
  const slotOf = slotsOf(shown);
  const levelOf = (i: number) => span / 2 - i * LEVEL_STEP;

  return {
    kind: 'column',
    you: null,
    subjects: [],
    guides: [],
    rows: [],
    radius: COLUMN_RADIUS,
    height,
    axes: view.axes.map((axis, i) => ({
      key: axis.key,
      priority: axis.priority,
      foot: columnPoint(i, count, 100, -height / 2),
      head: columnPoint(i, count, 100, height / 2),
    })),
    points: ranked.flatMap((c, level) =>
      c.agreements.flatMap((agreement, i): ScenePoint[] =>
        agreement === null
          ? []
          : [
              {
                candidateId: c.candidateId,
                axisKey: view.axes[i]!.key,
                at: columnPoint(i, count, agreement, levelOf(level)),
                slot: slotOf.get(c.candidateId) ?? null,
                best: view.bestByAxis[i]!.includes(c.candidateId),
                unranked: false,
              },
            ],
      ),
    ),
    levels: ranked.flatMap((c, level) => {
      const slot = slotOf.get(c.candidateId);
      if (slot === undefined) return [];
      const y = levelOf(level);
      const dashes = segmentsOf(c.agreements).flatMap(({ from, to, gap }): SceneDash[] =>
        dashesOf(columnPoint(from, count, c.agreements[from]!, y), columnPoint(to, count, c.agreements[to]!, y), gap ? GAP_DASH : SERIES_DASH[slot]).map((d) => ({ ...d, thin: gap })),
      );
      return [{ candidateId: c.candidateId, slot, y, dashes }];
    }),
  };
}

// ── Vues croisées : une position `p` est à `p` de la demi-arête, vers le pôle `positive` à droite, en haut
// et à l'avant.

export type Frame = { readonly width: number; readonly height: number };
type Insets = { readonly top: number; readonly right: number; readonly bottom: number; readonly left: number };

/** Pixels par unité de la vue à un sujet, dont la largeur et la hauteur s'étirent séparément. */
export const LINE_SCALE = 50;
/** Largeur utile de la zone des points à un sujet, au plus : au-delà, les écarts se lisent mal. */
const LINE_MAX = 560;
/** Au-dessus des lignes : le losange et « Vous » ; au-dessous : les pôles, sur trois lignes au plus. */
const LINE_TOP = 44;
const LINE_BOTTOM = 56;
/** Hauteur du cadre à un sujet, hors lignes. */
export const LINE_BANDS = LINE_TOP + LINE_BOTTOM;
const LINE_SIDE = 12;
export const PLANE_HALF = 4;
export const SPACE_HALF = 3;

/** Colonne des noms de la vue à un sujet. */
export const rowNameWidth = (width: number): number => (width < NARROW_FRAME ? 124 : 200);

/** Bandes gardées autour de la zone des points à un sujet : l'ensemble est centré dans le cadre. */
function lineInsets(width: number): Insets {
  const names = rowNameWidth(width);
  const side = Math.max(LINE_SIDE, (width - names - LINE_MAX) / 2);
  return { top: LINE_TOP, right: side, bottom: LINE_BOTTOM, left: side + names };
}

const slotsOf = (shown: PlaceSelection['shown']) => new Map(shown.map((s) => [s.candidateId, s.slot]));

/** Positions sur un, deux ou trois sujets. `frame` ne sert qu'à un sujet, où chaque ligne garde sa hauteur. */
export function crossModel(view: PlaceView, shown: PlaceSelection['shown'], cross: CrossView, frame: Frame): SceneModel {
  const slotOf = slotsOf(shown);
  const chosen = cross.subjects.map((key) => view.subjects.find((s) => s.key === key)!);
  const tone = (i: number): SceneGuide['tone'] => (chosen[i]!.priority ? 'priority' : 'subject');
  // Affichés en dernier : à la même place, c'est leur couleur qui reste visible.
  const placed = [...cross.placed].sort((a, b) => Number(slotOf.has(a.candidateId)) - Number(slotOf.has(b.candidateId)));
  const pointOf = (candidateId: string, at: Vec3): ScenePoint => ({
    candidateId,
    axisKey: cross.subjects[0]!,
    at,
    slot: slotOf.get(candidateId) ?? null,
    best: cross.closest.includes(candidateId),
    unranked: view.candidates.find((c) => c.candidateId === candidateId)!.rank === null,
  });
  const empty = { axes: [], levels: [], rows: [] };

  if (chosen.length === 1) {
    const insets = lineInsets(frame.width);
    const ranked = view.candidates.filter((c) => c.rank !== null);
    const half = Math.max(1, frame.width - insets.left - insets.right) / 2 / LINE_SCALE;
    const height = Math.max(1, frame.height - LINE_BANDS) / LINE_SCALE;
    const step = height / ranked.length;
    const rows = ranked.map((c, i) => ({ candidateId: c.candidateId, y: height / 2 - (i + 0.5) * step }));
    const rowOf = new Map(rows.map((r) => [r.candidateId, r.y]));
    const top = height / 2;
    const x = cross.respondent[0]! * half;
    const line = (x1: number, y1: number, x2: number, y2: number, t: SceneGuide['tone']): SceneGuide => ({ from: { x: x1, y: y1, z: 0 }, to: { x: x2, y: y2, z: 0 }, tone: t });
    const you = { x, y: top + 0.24, z: 0 };
    return {
      ...empty,
      kind: 'line',
      radius: half,
      height,
      rows,
      points: placed.map((c) => pointOf(c.candidateId, { x: c.at[0]! * half, y: rowOf.get(c.candidateId)!, z: 0 })),
      you,
      subjects: [{ key: chosen[0]!.key, negative: { x: -half, y: -top, z: 0 }, positive: { x: half, y: -top, z: 0 } }],
      guides: [
        line(-half, -top, half, -top, tone(0)),
        line(-half, -top, -half, top, 'frame'),
        line(half, -top, half, top, 'frame'),
        line(0, -top, 0, top, 'middle'),
        ...rows.map((r) => line(-half, r.y, half, r.y, 'frame')),
        // Repère vertical de la position du répondant, pour la lire sur chaque ligne ; il ne mène à aucun candidat.
        line(x, you.y, x, -top, 'you'),
      ],
    };
  }

  const flat = chosen.length === 2;
  const half = flat ? PLANE_HALF : SPACE_HALF;
  const vec = (at: readonly number[]): Vec3 => ({ x: at[0]! * half, y: at[1]! * half, z: (at[2] ?? 0) * half });
  const end = (i: number, sign: number) => vec([0, 1, 2].map((k) => (k === i ? sign : 0)));
  const corners = flat ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [-1, 1].flatMap((y) => [[-1, y, -1], [1, y, -1], [1, y, 1], [-1, y, 1]]);
  // Arêtes du carré, ou du cube : deux faces horizontales puis les quatre montants.
  const edges = corners.map((c, i): SceneGuide => ({ from: vec(c), to: vec(corners[i % 4 === 3 ? i - 3 : i + 1]!), tone: 'frame' }));
  const posts = flat ? [] : corners.slice(0, 4).map((c, i): SceneGuide => ({ from: vec(c), to: vec(corners[i + 4]!), tone: 'frame' }));
  const you = vec(cross.respondent);
  const points = placed.map((c) => pointOf(c.candidateId, vec(c.at)));
  // En trois dimensions, un fil jusqu'au sol donne la profondeur.
  const drops = flat ? [] : [you, ...points.map((p) => p.at)].map((at): SceneGuide => ({ from: at, to: { ...at, y: -half }, tone: 'drop' }));
  return {
    ...empty,
    kind: flat ? 'plane' : 'space',
    radius: half,
    height: 2 * half,
    points,
    you,
    subjects: chosen.map((s, i) => ({ key: s.key, negative: end(i, -1), positive: end(i, 1) })),
    guides: [...chosen.map((_, i): SceneGuide => ({ from: end(i, -1), to: end(i, 1), tone: tone(i) })), ...edges, ...posts, ...drops],
  };
}

/** Disposition de la vue affichée : la colonne sans sujet choisi, sinon les positions. */
export function sceneModel(view: PlaceView, shown: PlaceSelection['shown'], cross: CrossView | null, frame: Frame): SceneModel {
  return cross ? crossModel(view, shown, cross, frame) : columnModel(view, shown);
}

/** Vues que l'on peut tourner (FR-013) : les autres sont vues de face. */
export const canRotate = (kind: SceneModel['kind']): boolean => kind === 'column' || kind === 'space';

// ── Cadrage et textes superposés.

/** Champ vertical de la caméra, en degrés. */
export const FIELD_OF_VIEW = 28;

/** Sous cette largeur, les noms des candidats n'ont pas de place à côté de la colonne : ils passent au-dessus. */
export const NARROW_FRAME = 480;
/** Bande gardée en haut d'un cadre étroit pour ces noms, en pixels. */
export const NAME_BAND = 44;
/** Largeur, de chaque côté du plan, pour les pôles du premier sujet ; en dessous, ils passent sous le plan. */
const POLE_SIDE = 170;
/** À deux sujets sur un cadre étroit, les pôles horizontaux ont leur propre bande, tout en bas. */
export const sidePoles = (width: number): boolean => width >= 600;

/** Bandes réservées aux textes : le dessin est centré dans ce qui reste. */
export function insetsOf({ kind }: Pick<SceneModel, 'kind'>, width: number): Insets {
  if (kind === 'line') return lineInsets(width);
  if (kind === 'plane') return sidePoles(width) ? { top: 44, right: POLE_SIDE, bottom: 44, left: POLE_SIDE } : { top: 44, right: 12, bottom: 112, left: 12 };
  return { top: kind === 'column' && width < NARROW_FRAME ? NAME_BAND : 0, right: 0, bottom: 0, left: 0 };
}

/** Distance de la caméra pour que la scène entière tienne dans le cadre, textes compris. */
export function fitDistance(model: Pick<SceneModel, 'kind' | 'radius' | 'height'>, elevation: number, width: number, height: number): number {
  const half = height / 2;
  const focal = half / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const insets = insetsOf(model, width);
  if (!canRotate(model.kind)) {
    // De face et sans profondeur : l'échelle est la même partout.
    const scale = Math.min((width - insets.left - insets.right) / (2 * model.radius), (height - insets.top - insets.bottom) / model.height);
    return focal / Math.max(1, scale);
  }
  // Place gardée autour pour les noms des sujets ; presque rien sur un écran étroit.
  const availableX = Math.max(1, width / 2 - (width < NARROW_FRAME ? 10 : 90));
  const availableY = Math.max(1, half - insets.top / 2 - 30);
  // Le cube tourne dans le cylindre qui passe par ses arêtes.
  const radius = model.kind === 'space' ? model.radius * Math.SQRT2 : model.radius;
  const up = Math.sin(Math.abs(elevation));
  const out = Math.cos(elevation);
  // Côtés : le cercle le plus proche de l'œil, en haut ou en bas selon l'élévation.
  const sides = Math.hypot(radius, (radius * focal) / availableX) + (model.height / 2) * up;
  // Bord avant en bas et bord arrière en haut, ou l'inverse : le plus proche de l'œil l'emporte.
  const offset = (model.height / 2) * out + radius * up;
  const depth = Math.abs(radius * out - (model.height / 2) * up);
  return Math.max(sides, (offset * focal) / availableY + depth);
}

export type Label = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Autres places essayées, dans l'ordre, avant de décaler ou de masquer. */
  readonly others?: readonly { readonly x: number; readonly y: number }[];
  /** Décalé vers le bas ou le haut jusqu'à une place libre ; sinon masqué s'il en recouvre un autre. */
  readonly required: boolean;
};

type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/**
 * Place les textes dans l'ordre de priorité reçu ; `x` et `y` : coin haut gauche. `null` : masqué.
 * `obstacles` : points dessinés, que les textes évitent.
 */
export function placeLabels(labels: readonly Label[], frame: Frame, obstacles: readonly Box[] = []): readonly ({ x: number; y: number } | null)[] {
  const taken: Box[] = [...obstacles];
  const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
  return labels.map((label) => {
    const free = ({ x, y }: { x: number; y: number }) =>
      y >= 0 && y + label.height <= frame.height && taken.every((t) => x >= t.x + t.width || x + label.width <= t.x || y >= t.y + t.height || y + label.height <= t.y);
    const [wanted, ...others] = [label, ...(label.others ?? [])].map((at) => ({ x: clamp(at.x, frame.width - label.width), y: clamp(at.y, frame.height - label.height) }));
    // Puis, pour un texte obligatoire, juste au-dessous ou au-dessus de ce qui est déjà posé, au plus près.
    const away = (at: { x: number; y: number }) => Math.hypot(at.x - wanted!.x, at.y - wanted!.y);
    const shifted = label.required
      ? taken
          .flatMap((t) => [t.y + t.height, t.y - label.height])
          .flatMap((y) => [wanted!, ...others].map(({ x }) => ({ x, y })))
          .sort((a, b) => away(a) - away(b))
      : [];
    const at = [wanted!, ...others, ...shifted].find(free);
    if (!at && !label.required) return null;
    const placed = at ?? wanted!;
    taken.push({ ...placed, width: label.width, height: label.height });
    return placed;
  });
}
