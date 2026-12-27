// Résumé d'un candidat (017, FR-002 à FR-004 ; research.md R3 et R4) : sujets clés, puis sujets les
// plus et les moins alignés parmi les autres. L'ordre se décide sur les fractions exactes ; seul
// `flat` compare les pourcentages affichés, car il dit ce que la personne voit.
import { cmp } from '../ratio';
import type { Score, SubjectScore } from '../score';

/** Longueur maximale des listes `most` et `least`. */
export const SUMMARY_LIST_SIZE = 3;

export type CandidateSummary = {
  /** Tous les sujets clés, en ordre habituel, y compris sans score. */
  readonly priorities: readonly SubjectScore[];
  readonly most: readonly SubjectScore[];
  /** Sujets strictement moins alignés que le dernier de `most`. */
  readonly least: readonly SubjectScore[];
  /** Pourcentage affiché commun à tous les autres sujets (deux au moins) ; `most` et `least` sont alors vides. */
  readonly flat: null | { readonly percent: number; readonly count: number };
  /** Aucun sujet, clé ou non, n'a de score. */
  readonly empty: boolean;
};

type ScoredSubject = SubjectScore & { readonly score: Score };

/** À pourcentage égal : nombre de questions décroissant, puis ordre habituel. */
const byWeight = (a: SubjectScore, b: SubjectScore) => b.count - a.count || a.themeIndex - b.themeIndex;

export function candidateSummary(subjects: readonly SubjectScore[]): CandidateSummary {
  const priorities = subjects.filter((s) => s.priority);
  const others = subjects.filter((s): s is ScoredSubject => !s.priority && s.score !== null);
  const empty = subjects.every((s) => s.score === null);

  const percent = others[0]?.score.percent;
  if (percent !== undefined && others.length >= 2 && others.every((s) => s.score.percent === percent)) {
    return { priorities, most: [], least: [], flat: { percent, count: others.length }, empty };
  }

  const most = [...others].sort((a, b) => cmp(b.score.ratio, a.score.ratio) || byWeight(a, b)).slice(0, SUMMARY_LIST_SIZE);
  const last = most.at(-1);
  const least = last
    ? others
        .filter((s) => cmp(s.score.ratio, last.score.ratio) < 0)
        .sort((a, b) => cmp(a.score.ratio, b.score.ratio) || byWeight(a, b))
        .slice(0, SUMMARY_LIST_SIZE)
    : [];
  return { priorities, most, least, flat: null, empty };
}
