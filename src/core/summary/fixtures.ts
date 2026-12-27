// Cas fictifs pour les tests du résumé (017). Non réexporté par `index.ts`.
import { selectionOf, tinyBank } from '../bank/fixtures';
import type { PositionCell, ScaleValue } from '../dataset';
import { scoreCandidates, type CandidateScore } from '../score';
import type { Answer, Mode } from '../types';

export type Case = {
  readonly themes: readonly string[];
  /** Nombre de premiers sujets de `themes` qui sont des sujets clés. */
  readonly priorities: number;
  /** Sujets de chaque question, puis réponse à cette question. */
  readonly questions: readonly (readonly [themes: readonly string[], answer: Answer])[];
  /** Position de chaque candidat par question ; `null` : inconnue. */
  readonly positions: Readonly<Record<string, readonly (ScaleValue | null)[]>>;
  readonly mode?: Mode;
};

/** Identifiants `q01`, `q02`, … dans l'ordre des questions du cas. */
export function resultOf({ themes, priorities, questions, positions, mode = 'full' }: Case) {
  const ids = questions.map((_, i) => `q${String(i + 1).padStart(2, '0')}`);
  const cells = Object.entries(positions).map(([id, row]) => [id, row.map((v): PositionCell => (v === null ? null : [v, 'p']))] as const);
  const bank = tinyBank(themes, questions.map(([t], i) => [ids[i]!, t] as const), Object.fromEntries(cells));
  const priority = new Set(Array.from({ length: priorities }, (_, i) => i));
  const board = scoreCandidates({
    bank,
    selection: selectionOf(bank, ids, mode, [...priority]),
    state: { bankVersion: 1, mode, priorities: themes.slice(0, priorities), answers: questions.map(([, answer]) => answer) },
    versionCount: 1,
  });
  const byId = new Map([...board.ranked, ...board.insufficient].map((c): [string, CandidateScore] => [c.candidate.id, c]));
  const candidate = (id: string): CandidateScore => {
    const found = byId.get(id);
    if (!found) throw new RangeError(`candidat absent du cas : ${id}`);
    return found;
  };
  return { bank, priority, board, candidate };
}
