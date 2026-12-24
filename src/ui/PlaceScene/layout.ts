// Disposition pure de la scène (015, FR-004 à FR-007) : `PlaceView` et sélection → `SceneModel`.
// L'accord est placé tel quel ; ni three.js ni calcul de proximité ici.
import type { PlaceSelection, PlaceView } from '@/lib/results/types';
import { GAP_DASH, pointAt, segmentsOf, SERIES_DASH } from '../RadarChart/geometry';
import type { SceneDash, SceneModel, ScenePoint, Vec3 } from './types';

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
  const slotOf = new Map(shown.map((s) => [s.candidateId, s.slot]));
  const levelOf = (i: number) => span / 2 - i * LEVEL_STEP;

  return {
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

// ── Cadrage et textes superposés.

/** Champ vertical de la caméra, en degrés. */
export const FIELD_OF_VIEW = 28;

/** Sous cette largeur, les noms des candidats n'ont pas de place à côté de la colonne : ils passent au-dessus. */
export const NARROW_FRAME = 480;
/** Bande gardée en haut d'un cadre étroit pour ces noms, en pixels. */
export const NAME_BAND = 44;

/** Bande réservée aux noms : la colonne est centrée dans ce qui reste. */
export const nameBand = (width: number): number => (width < NARROW_FRAME ? NAME_BAND : 0);

/** Distance de la caméra pour que la colonne entière tienne dans le cadre, textes compris. */
export function fitDistance(model: Pick<SceneModel, 'radius' | 'height'>, elevation: number, width: number, height: number): number {
  const half = height / 2;
  const focal = half / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  // Place gardée autour de la colonne pour les noms des sujets ; presque rien sur un écran étroit.
  const availableX = Math.max(1, width / 2 - (width < NARROW_FRAME ? 10 : 90));
  const availableY = Math.max(1, half - nameBand(width) / 2 - 30);
  const { radius } = model;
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
  /** Décalé vers le bas ou le haut jusqu'à une place libre ; sinon masqué s'il en recouvre un autre. */
  readonly required: boolean;
};

/** Place les textes dans l'ordre de priorité reçu ; `x` et `y` : coin haut gauche. `null` : masqué. */
export function placeLabels(labels: readonly Label[], frame: { readonly width: number; readonly height: number }): readonly ({ x: number; y: number } | null)[] {
  const taken: { x: number; y: number; width: number; height: number }[] = [];
  const clamp = (value: number, max: number) => Math.max(0, Math.min(max, value));
  return labels.map((label) => {
    const x = clamp(label.x, frame.width - label.width);
    const free = (y: number) =>
      y >= 0 && y + label.height <= frame.height && taken.every((t) => x >= t.x + t.width || x + label.width <= t.x || y >= t.y + t.height || y + label.height <= t.y);
    const wanted = clamp(label.y, frame.height - label.height);
    // Places candidates : celle voulue, puis juste au-dessous ou au-dessus de chaque texte déjà posé.
    const tries = label.required ? [wanted, ...taken.flatMap((t) => [t.y + t.height, t.y - label.height]).sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))] : [wanted];
    const y = tries.find(free);
    if (y === undefined && !label.required) return null;
    const placed = { x, y: y ?? wanted };
    taken.push({ ...placed, width: label.width, height: label.height });
    return placed;
  });
}
