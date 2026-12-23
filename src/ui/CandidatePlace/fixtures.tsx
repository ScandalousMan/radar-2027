// Données fictives et section pilotée par le vrai réducteur : stories et tests seulement.
import { useState } from 'react';
import { initialPlaceSelection, placeSelectionReducer, refusalOf } from '@/lib/results/place-selection';
import type { PlaceCandidate, PlaceSelection, PlaceView, RadarView } from '@/lib/results/types';
import { CandidatePlace } from './CandidatePlace';

const THEMES = ['International', 'Société', 'Économie', 'Fiscalité', 'Immigration', 'Santé', 'Sécurité', 'Justice', 'Institutions', 'Démocratie', 'Numérique', 'Agriculture', 'Travail', 'Défense', 'Environnement', 'Transport', 'Énergie', 'Éducation'];

const candidate = (i: number, patch: Partial<PlaceCandidate> = {}): PlaceCandidate => ({
  candidateId: `k${i}`,
  name: `Camille Exemple ${i}`,
  withdrawn: false,
  rank: i,
  percent: 80 - 5 * i,
  agreements: THEMES.map((_, t) => ((t * 5 + i) % 13 === 0 ? null : 15 + ((t * 37 + i * 23) % 80))),
  ...patch,
});

export function fakePlaceView(patches: Record<number, Partial<PlaceCandidate>> = {}, ranked = 7): PlaceView {
  const candidates = Array.from({ length: ranked }, (_, i) => candidate(i + 1, patches[i + 1]));
  const axes = THEMES.map((label, i) => ({ key: `t${i}`, label, priority: i === 2 || i === 5 || i === 14 }));
  return {
    axes,
    candidates: [...candidates, candidate(ranked + 1, { name: 'Dominique Hors-Classement', rank: null, percent: null })],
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

/** La section avec son état, comme dans la page ; `toggles` : candidats basculés d'avance. */
export function LivePlace({ view, toggles = [], toRadar = radarOf }: { view: PlaceView; toggles?: readonly string[]; toRadar?: typeof radarOf }) {
  const [selection, setSelection] = useState(() => toggles.reduce((s, candidateId) => placeSelectionReducer(s, { type: 'toggleCandidate', candidateId }, []), initialPlaceSelection(view)));
  return (
    <CandidatePlace
      view={view}
      selection={selection}
      radar={toRadar(view, selection)}
      refusalOf={(action) => refusalOf(selection, action, [])}
      onSelectionChange={(action) => setSelection((s) => placeSelectionReducer(s, action, []))}
    />
  );
}
