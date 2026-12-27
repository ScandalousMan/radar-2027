// Questions qui séparent deux candidats (017, FR-008 ; research.md R8). Deux positions différentes ne
// sont pas toujours opposées : rien ici ne parle de désaccord.
import type { BankVersion } from '../bank';
import type { ScaleValue } from '../dataset';
import type { CandidateScore } from '../score';

/** Nombre maximal de questions listées. */
export const MAX_POSITION_GAPS = 5;

export type PositionGap = {
  readonly questionId: string;
  readonly answer: ScaleValue;
  /** Positions des deux candidats, dans l'ordre demandé. */
  readonly positions: readonly [ScaleValue, ScaleValue];
  readonly gap: 1 | 2 | 3 | 4;
  /** L'un des sujets de la question, principal ou second, est un sujet clé. */
  readonly priority: boolean;
};

export type PositionGaps = {
  readonly gaps: readonly PositionGap[];
  /** Questions répondues où les deux positions sont connues : 0 s'il n'y a rien à comparer. */
  readonly shared: number;
};

function compareGaps(a: PositionGap, b: PositionGap): number {
  return b.gap - a.gap || Number(b.priority) - Number(a.priority) || (a.questionId < b.questionId ? -1 : a.questionId > b.questionId ? 1 : 0);
}

/** Écart décroissant, puis sujets clés, puis identifiant. `a` et `b` viennent du même résultat. */
export function positionGaps(bank: BankVersion, priority: ReadonlySet<number>, a: CandidateScore, b: CandidateScore): PositionGaps {
  if (a.questions.length !== b.questions.length) throw new RangeError(`résultats différents : ${a.questions.length} et ${b.questions.length} questions`);
  const gaps: PositionGap[] = [];
  let shared = 0;
  a.questions.forEach(({ questionId, answer, candidatePosition }, i) => {
    const other = b.questions[i]!;
    if (other.questionId !== questionId) throw new RangeError(`résultats différents : ${questionId} et ${other.questionId}`);
    const question = bank.questionById.get(questionId);
    if (!question) throw new RangeError(`question absente de la banque : ${questionId}`);
    if (typeof answer !== 'number' || candidatePosition === null || other.candidatePosition === null) return;
    shared++;
    const positions = [candidatePosition[0], other.candidatePosition[0]] as const;
    const gap = Math.abs(positions[0] - positions[1]) as 0 | PositionGap['gap'];
    if (gap === 0) return;
    gaps.push({ questionId, answer, positions, gap, priority: question.themeIndices.some((t) => priority.has(t)) });
  });
  return { gaps: gaps.sort(compareGaps).slice(0, MAX_POSITION_GAPS), shared };
}
