// Données fictives et section pilotée par le vrai réducteur : stories et tests seulement.
import { useMemo, useState } from 'react';
import { ratio, sideOf, toNumber } from '@/core';
import { crossView, placeSheet } from '@/lib/results/place';
import { initialPlaceSelection, placeSelectionReducer, refusalOf } from '@/lib/results/place-selection';
import poleTerms from '@/lib/results/pole-terms.fr.json';
import type { PlaceCandidate, PlacePosition, PlaceSelection, PlaceView, RadarView } from '@/lib/results/types';
import { CandidatePlace, type CandidatePlaceProps } from './CandidatePlace';

const THEMES = ['International', 'Société', 'Économie', 'Fiscalité', 'Immigration', 'Santé', 'Sécurité', 'Justice', 'Institutions', 'Démocratie', 'Numérique', 'Agriculture', 'Travail', 'Défense', 'Environnement', 'Transport', 'Énergie', 'Éducation'];

/** Termes de l'annexe A, dans le même ordre que `THEMES`. */
const TERMS = Object.values(poleTerms);

/** Position fictive, en sixièmes de la distance entre le milieu et un pôle. */
const position = (sixths: number): PlacePosition => {
  const value = ratio(sixths, 6);
  return { value, at: toNumber(value), side: sideOf(value) };
};

const candidate = (i: number, patch: Partial<PlaceCandidate> = {}): PlaceCandidate => ({
  candidateId: `k${i}`,
  name: `Camille Exemple ${i}`,
  withdrawn: false,
  rank: i,
  percent: 80 - 5 * i,
  agreements: THEMES.map((_, t) => ((t * 5 + i) % 13 === 0 ? null : 15 + ((t * 37 + i * 23) % 80))),
  positions: THEMES.map((_, t) => ((t * 5 + i) % 13 === 0 || (t + i) % 7 === 0 ? null : position(((t * 7 + i * 5) % 13) - 6))),
  gapCauses: THEMES.map(() => null),
  ...patch,
});

export function fakePlaceView(patches: Record<number, Partial<PlaceCandidate>> = {}, ranked = 7, blocked: readonly string[] = []): PlaceView {
  const candidates = Array.from({ length: ranked }, (_, i) => candidate(i + 1, patches[i + 1]));
  const axes = THEMES.map((label, i) => ({ key: `t${i}`, label, priority: i === 2 || i === 5 || i === 14 }));
  return {
    axes,
    subjects: axes.map((axis, i) => {
      const unknown = blocked.includes(axis.key);
      return { ...axis, terms: TERMS[i]!, respondent: unknown ? null : position(((i * 4) % 11) - 5), blocked: unknown ? 'respondent-unknown' : null };
    }),
    candidates: [...candidates, candidate(ranked + 1, { name: 'Dominique Hors-Classement', rank: null, percent: null, ...patches[ranked + 1] })],
    bestByAxis: axes.map((_, a) => {
      const best = Math.max(...candidates.map((c) => c.agreements[a] ?? -1));
      return candidates.filter((c) => c.agreements[a] === best).map((c) => c.candidateId);
    }),
  };
}

function radarOf(view: PlaceView, { shown }: PlaceSelection): RadarView | null {
  const series = [...shown]
    .sort((a, b) => a.slot - b.slot)
    .map(({ candidateId, slot }) => {
      const c = view.candidates.find((x) => x.candidateId === candidateId)!;
      return { slot, name: c.name, values: c.agreements };
    });
  return series.some((s) => s.values.filter((v) => v !== null).length >= 3) ? { axes: view.axes, series } : null;
}

export type LivePlaceProps = {
  view: PlaceView;
  /** Candidats basculés d'avance. */
  toggles?: readonly string[];
  /** Sujets choisis d'avance. */
  subjects?: readonly string[];
  overview?: PlaceSelection['overview'];
  toRadar?: typeof radarOf;
} & Pick<CandidatePlaceProps, 'loadScene'>;

/** La section avec son état, comme dans la page. */
export function LivePlace({ view, toggles = [], subjects = [], overview = 'column', toRadar = radarOf, loadScene }: LivePlaceProps) {
  const blocked = view.subjects.filter((s) => s.blocked).map((s) => s.key);
  const [selection, setSelection] = useState(() =>
    [
      ...toggles.map((candidateId) => ({ type: 'toggleCandidate', candidateId }) as const),
      { type: 'showOverview', overview } as const,
      ...subjects.map((subject) => ({ type: 'toggleSubject', subject }) as const),
    ].reduce((s, action) => placeSelectionReducer(s, action, blocked), initialPlaceSelection(view)),
  );
  const cross = useMemo(() => (selection.subjects.length > 0 ? crossView(view, selection.subjects) : null), [view, selection.subjects]);
  return (
    <CandidatePlace
      view={view}
      selection={selection}
      radar={toRadar(view, selection)}
      cross={cross}
      refusalOf={(action) => refusalOf(selection, action, blocked)}
      sheetOf={(id, axisKey) => placeSheet(view, id, selection.subjects, axisKey)}
      loadScene={loadScene}
      onSelectionChange={(action) => setSelection((s) => placeSelectionReducer(s, action, blocked))}
    />
  );
}
