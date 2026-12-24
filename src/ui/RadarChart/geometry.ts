// Géométrie pure du radar (011, R13) : position des points et tronçons de tracé. Aucune proximité
// n'est calculée ici, les valeurs (0 à 100, ou `null`) viennent du score par thème.
export type Point = { readonly x: number; readonly y: number };

/** Point de l'axe `index` (le premier en haut, sens horaire) à `value` % du rayon. */
export function pointAt(index: number, count: number, value: number, radius: number, center: Point): Point {
  const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
  const r = (Math.min(100, Math.max(0, value)) / 100) * radius;
  return { x: center.x + r * Math.cos(angle), y: center.y + r * Math.sin(angle) };
}

/** Motif de trait par emplacement : les séries se distinguent sans la couleur (FR-018 ; colonne de la 015). */
export const SERIES_DASH = { 1: undefined, 2: '8 4', 3: '3 3', 4: '10 3 2 3' } as const;
/** Tronçon qui enjambe un axe sans donnée : pointillé fin. */
export const GAP_DASH = '1 4';

export type Segment = { readonly from: number; readonly to: number; readonly gap: boolean };

/** Tronçons entre axes renseignés successifs ; `gap` si au moins un axe sans donnée les sépare. */
export function segmentsOf(values: readonly (number | null)[]): readonly Segment[] {
  const n = values.length;
  const known = values.flatMap((v, i) => (v === null ? [] : [i]));
  if (known.length < 2) return [];
  const pairs = known.map((from, k) => ({ from, to: known[(k + 1) % known.length]! }));
  // Deux axes renseignés : un seul trait, pas un aller-retour.
  // Un trait qui enjambe la moitié du tour ou plus passerait par le centre et se lirait 0 % : il est omis.
  const span = (from: number, to: number) => (to - from + n) % n;
  return (known.length === 2 ? pairs.slice(0, 1) : pairs)
    .map(({ from, to }) => (known.length === 2 && span(from, to) > n / 2 ? { from: to, to: from } : { from, to }))
    .filter(({ from, to }) => span(from, to) * 2 < n)
    .map(({ from, to }) => ({ from, to, gap: span(from, to) !== 1 }));
}

/** Indices des axes les plus proches, les plus éloignés et sans donnée. */
export function extremesOf(values: readonly (number | null)[]) {
  const known = values.filter((v): v is number => v !== null);
  const max = known.length ? Math.max(...known) : null;
  const min = known.length ? Math.min(...known) : null;
  const at = (target: number | null) => values.flatMap((v, i) => (v !== null && v === target ? [i] : []));
  return { max, min, closest: at(max), farthest: at(min), missing: values.flatMap((v, i) => (v === null ? [i] : [])) };
}
