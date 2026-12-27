// Classement serré (017, FR-010 ; research.md R10), sur les pourcentages affichés.
import type { CandidateScore } from '../score';
import { bandOf } from '../types';

/** Écart affiché avec le premier, en points, inclusif. */
export const TIGHT_RANKING_POINTS = 5;

export type RankingTightness = {
  /** Candidats à `TIGHT_RANKING_POINTS` points ou moins du premier, premier compris ; 0 sans classement. */
  readonly closeCount: number;
  /** Au moins un candidat classé, et tous dans la bande `mixed`. */
  readonly allMixed: boolean;
};

/** `ranked` : candidats classés, dans l'ordre du classement. */
export function rankingTightness(ranked: readonly CandidateScore[]): RankingTightness {
  const percents = ranked.map((c) => c.global!.percent);
  const first = percents[0];
  if (first === undefined) return { closeCount: 0, allMixed: false };
  return {
    closeCount: percents.filter((p) => first - p <= TIGHT_RANKING_POINTS).length,
    allMixed: percents.every((p) => bandOf(p) === 'mixed'),
  };
}
