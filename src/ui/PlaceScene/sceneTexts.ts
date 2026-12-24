// Textes superposés à la scène (015, T017 et T028) : pour chaque vue, quoi écrire et où, dans l'ordre de
// priorité. Le composant les affiche ; `placeLabels` règle les recouvrements.
import type { CrossView, PlaceView, SeriesSlot, ThemeKey } from '@/lib/results/types';
import { columnPoint, LINE_SCALE, NAME_BAND, NARROW_FRAME, sidePoles, type Label } from './layout';
import type { Project, SceneModel, Vec3 } from './types';

type Size = { readonly width: number; readonly height: number };
type Place = (project: Project, size: Size, frame: Size) => Pick<Label, 'x' | 'y' | 'others'>;

export type SceneText = { readonly key: string; readonly required: boolean; readonly place: Place } & (
  | { readonly kind: 'you'; readonly at: readonly number[] }
  | { readonly kind: 'name'; readonly candidateId: string; readonly slot: SeriesSlot | null; readonly unranked: boolean; readonly at: readonly number[] | null }
  | { readonly kind: 'axis'; readonly axisKey: ThemeKey }
  | { readonly kind: 'pole'; readonly subject: ThemeKey; readonly pole: 'negative' | 'positive'; readonly width: number; readonly arrow: boolean; readonly align: 'left' | 'center' | 'right' }
  | { readonly kind: 'ring'; readonly percent: number }
);

const RINGS = [25, 50, 75];
/** Écart entre le dessin et un texte, en pixels. */
const GAP = 8;
/** Demi-côté réservé à un point ou au losange, en pixels. */
export const POINT_BOX = 8;

/** Colonne : candidats affichés, sujets clés, autres sujets, repères de l'échelle. */
export function columnTexts(view: PlaceView, model: SceneModel): readonly SceneText[] {
  const count = view.axes.length;
  const names = model.levels.map(
    ({ candidateId, slot, y }, i): SceneText => ({
      kind: 'name',
      key: candidateId,
      candidateId,
      slot,
      unranked: false,
      at: null,
      required: true,
      // À gauche du bord de l'étage, où qu'il soit après rotation ; cadre étroit : deux par ligne, en haut.
      place: (project, { width, height }, frame) => {
        if (frame.width < NARROW_FRAME) return { x: i % 2 === 0 ? GAP / 2 : frame.width / 2, y: GAP / 2 + (Math.floor(i / 2) * NAME_BAND) / 2 };
        const rim = model.axes.map((a) => project({ ...a.foot, y }));
        const edge = rim.reduce((left, p) => (p.x < left.x ? p : left));
        return { x: edge.x - GAP - width, y: edge.y - height / 2 };
      },
    }),
  );
  const outward = (foot: Vec3, head: Vec3, project: Project, { width, height }: Size) => {
    const center = project({ x: 0, y: 0, z: 0 });
    const low = project(foot);
    const high = project(head);
    // En bas pour un sujet à l'avant, en haut pour un sujet à l'arrière : toujours hors de la colonne.
    const front = Math.abs(low.y - center.y) >= Math.abs(high.y - center.y);
    const at = front ? low : high;
    const below = at.y >= center.y;
    return { x: at.x - width / 2 + ((at.x - center.x) / Math.max(1, Math.abs(center.x))) * (width / 2), y: below ? at.y + GAP / 2 : at.y - GAP / 2 - height };
  };
  const subject = (priority: boolean) =>
    model.axes
      .filter((a) => a.priority === priority)
      .map(({ key, foot, head }): SceneText => ({ kind: 'axis', key, axisKey: key, required: priority, place: (project, size) => outward(foot, head, project, size) }));
  const scale = RINGS.map(
    (percent): SceneText => ({
      kind: 'ring',
      key: `ring-${percent}`,
      percent,
      required: false,
      place: (project, { width, height }) => {
        const at = project(columnPoint(Math.round(count / 4), count, percent, -model.height / 2));
        return { x: at.x - width / 2, y: at.y - height };
      },
    }),
  );
  return [...names, ...subject(true), ...subject(false), ...scale];
}

/**
 * Vues croisées : « Vous », candidats affichés, pôles, puis les plus proches et les autres candidats,
 * masqués s'ils ne tiennent pas (la liste et le tableau les nomment). À un sujet, les noms sont ceux des lignes.
 */
export function crossTexts(model: SceneModel, cross: CrossView, frameWidth: number): readonly SceneText[] {
  const narrow = frameWidth < NARROW_FRAME;
  const you: SceneText = {
    kind: 'you',
    key: 'you',
    at: cross.respondent,
    required: true,
    place: (project, { width, height }) => {
      const at = project(model.you!);
      const above = { x: at.x - width / 2, y: at.y - GAP - POINT_BOX / 2 - height };
      return { ...above, others: [{ x: above.x, y: at.y + GAP + POINT_BOX / 2 }] };
    },
  };

  const pole = (index: number, sign: 'negative' | 'positive'): SceneText => {
    const { key, [sign]: end } = model.subjects[index]!;
    const base = { kind: 'pole', key: `${sign}/${key}`, subject: key, pole: sign, required: true } as const;
    const first = sign === 'negative';
    if (model.kind === 'line') {
      // Cadre étroit : un pôle par ligne, pour que les termes longs tiennent.
      const width = narrow ? frameWidth - 2 * GAP : model.radius * LINE_SCALE - GAP;
      return {
        ...base,
        width,
        arrow: true,
        align: first ? 'left' : 'right',
        place: (project, size, frame) => {
          const at = project(end);
          if (narrow) return { x: first ? GAP : frame.width - GAP - size.width, y: at.y + GAP / 2 + (first ? 0 : size.height + 2) };
          return { x: first ? at.x : at.x - size.width, y: at.y + GAP / 2 };
        },
      };
    }
    if (model.kind === 'plane' && index === 0) {
      if (sidePoles(frameWidth)) {
        return { ...base, width: 150, arrow: false, align: first ? 'right' : 'left', place: (project, { width, height }) => {
          const at = project(end);
          return { x: first ? at.x - GAP - width : at.x + GAP, y: at.y - height / 2 };
        } };
      }
      return { ...base, width: frameWidth / 2 - GAP, arrow: true, align: first ? 'left' : 'right', place: (project, { width }, frame) => ({
        x: first ? GAP / 2 : frame.width - GAP / 2 - width,
        y: project({ x: 0, y: -model.radius, z: 0 }).y + 40,
      }) };
    }
    if (model.kind === 'plane') {
      return { ...base, width: narrow ? frameWidth - GAP : 320, arrow: false, align: 'center', place: (project, { width, height }) => {
        const at = project(end);
        return { x: at.x - width / 2, y: first ? at.y + GAP / 2 : at.y - GAP / 2 - height };
      } };
    }
    return { ...base, width: narrow ? 96 : 150, arrow: false, align: 'center', place: (project, { width, height }) => {
      // Au bout de l'axe, repoussé vers l'extérieur.
      const center = project({ x: 0, y: 0, z: 0 });
      const at = project(end);
      const out = (d: number) => Math.max(-1, Math.min(1, d / 60));
      const x = at.x - width / 2 + out(at.x - center.x) * (width / 2 + GAP / 2);
      const y = at.y - height / 2 + out(at.y - center.y) * (height / 2 + GAP / 2);
      // Un peu de côté avant de quitter le bout de l'axe.
      return { x, y, others: [0.25, -0.25, 0.5, -0.5].map((share) => ({ x: x + share * width, y })) };
    } };
  };
  const poles = model.subjects.flatMap((_, i) => [pole(i, 'negative'), pole(i, 'positive')]);
  if (model.kind === 'line') return [you, ...poles];

  const coordinates = new Map(cross.placed.map((c) => [c.candidateId, c.at]));
  const name = (p: SceneModel['points'][number]): SceneText => ({
    kind: 'name',
    key: p.candidateId,
    candidateId: p.candidateId,
    slot: p.slot,
    unranked: p.unranked,
    at: coordinates.get(p.candidateId)!,
    required: p.slot !== null,
    place: (project, { width, height }) => {
      const at = project(p.at);
      const room = POINT_BOX + 2;
      const beside = at.y - height / 2;
      return {
        x: at.x + room,
        y: beside,
        others: [
          { x: at.x - room - width, y: beside },
          { x: at.x - width / 2, y: at.y + room },
          { x: at.x - width / 2, y: at.y - room - height },
        ],
      };
    },
  });
  const shown = model.points.filter((p) => p.slot !== null);
  const rest = model.points.filter((p) => p.slot === null);
  return [you, ...shown.map(name), ...poles, ...rest.filter((p) => p.best).map(name), ...rest.filter((p) => !p.best).map(name)];
}
