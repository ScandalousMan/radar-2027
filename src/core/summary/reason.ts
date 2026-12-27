// Raison pour laquelle un candidat n'est pas classé (017, FR-007 ; research.md R7).
import type { CandidateScore } from '../score';
import { COVERAGE_THRESHOLD } from '../types';

export type UnrankedReason =
  | { readonly kind: 'no-answer' }
  | { readonly kind: 'too-few-positions'; readonly known: number; readonly answered: number; readonly required: number }
  | { readonly kind: 'too-few-on-priorities'; readonly known: number; readonly answered: number };

/** Plus petit nombre de positions connues dont la part dans `answered` atteint le seuil, en entiers. */
function requiredPositions(answered: number): number {
  const hundredths = COVERAGE_THRESHOLD * answered;
  const rest = hundredths % 100;
  return (hundredths - rest) / 100 + (rest > 0 ? 1 : 0);
}

/** `null` si et seulement si le candidat est classé ; sinon la première raison qui s'applique. */
export function unrankedReason({ status, coverage }: CandidateScore): UnrankedReason | null {
  if (status === 'ranked') return null;
  if (coverage === null) return { kind: 'no-answer' };
  const { known, answered } = coverage;
  const required = requiredPositions(answered);
  return known < required ? { kind: 'too-few-positions', known, answered, required } : { kind: 'too-few-on-priorities', known, answered };
}
