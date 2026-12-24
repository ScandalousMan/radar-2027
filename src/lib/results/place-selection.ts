// Choix de la section « place parmi les candidats » (015, data-model.md § 5). Réducteur pur.
import { DEFAULT_PLACE_SHOWN, MAX_PLACE_SHOWN, MAX_PLACE_SUBJECTS, type PlaceAction, type PlaceRefusal, type PlaceSelection, type PlaceView, type SeriesSlot, type ThemeKey } from './types';

const SLOTS: readonly SeriesSlot[] = [1, 2, 3, 4];

type Shown = PlaceSelection['shown'];

/** Ajoute au plus petit emplacement libre ; sans effet s'il n'y en a plus. */
function withCandidate(shown: Shown, candidateId: string): Shown {
  const slot = SLOTS.find((s) => shown.every((c) => c.slot !== s));
  return slot === undefined ? shown : [...shown, { candidateId, slot }];
}

/** Colonne, premiers du classement, aucun sujet. Un non classé n'est jamais affiché d'office. */
export function initialPlaceSelection(view: PlaceView): PlaceSelection {
  const first = view.candidates.filter((c) => c.rank !== null).slice(0, DEFAULT_PLACE_SHOWN);
  return { overview: 'column', shown: first.reduce<Shown>((shown, c) => withCandidate(shown, c.candidateId), []), subjects: [] };
}

/** Raison du refus, ou `null`. `blocked` : sujets non croisables, qui se retirent mais ne s'ajoutent pas. */
export function refusalOf(state: PlaceSelection, action: PlaceAction, blocked: readonly ThemeKey[]): PlaceRefusal | null {
  switch (action.type) {
    case 'toggleCandidate':
      if (state.shown.some((c) => c.candidateId === action.candidateId)) return state.shown.length === 1 ? 'last' : null;
      return state.shown.length >= MAX_PLACE_SHOWN ? 'limit' : null;
    case 'toggleSubject':
      if (state.subjects.includes(action.subject)) return null;
      if (blocked.includes(action.subject)) return 'blocked';
      return state.subjects.length >= MAX_PLACE_SUBJECTS ? 'subjects-full' : null;
    case 'showOverview':
      return null;
  }
}

/** Une action refusée renvoie le même objet d'état. */
export function placeSelectionReducer(state: PlaceSelection, action: PlaceAction, blocked: readonly ThemeKey[]): PlaceSelection {
  if (refusalOf(state, action, blocked) !== null) return state;
  switch (action.type) {
    case 'toggleCandidate': {
      const others = state.shown.filter((c) => c.candidateId !== action.candidateId);
      return { ...state, shown: others.length < state.shown.length ? others : withCandidate(state.shown, action.candidateId) };
    }
    case 'toggleSubject': {
      if (!state.subjects.includes(action.subject)) return { ...state, overview: 'column', subjects: [...state.subjects, action.subject] };
      const subjects = state.subjects.filter((s) => s !== action.subject);
      return { ...state, overview: subjects.length === 0 ? 'column' : state.overview, subjects };
    }
    case 'showOverview':
      return { ...state, overview: action.overview, subjects: [] };
  }
}
