// @vitest-environment node
// Questions qui séparent deux candidats (017, FR-008 ; research.md R8).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { bankFromDataset } from '../bank';
import { syntheticDatasetRules45 } from '../bank/fixtures';
import type { ScaleValue } from '../dataset';
import { scoreCandidates } from '../score';
import { selectQuestions, selectionSize } from '../selection';
import type { Answer, Mode } from '../types';
import { resultOf } from './fixtures';
import { MAX_POSITION_GAPS, positionGaps } from './gaps';

type Question = readonly [themes: readonly string[], answer: Answer, x: ScaleValue | null, y: ScaleValue | null];

/** `a` est le seul sujet clé. */
function gapsOf(questions: readonly Question[], [first, second] = ['x', 'y']) {
  const { bank, priority, candidate } = resultOf({
    themes: ['a', 'b', 'c'],
    priorities: 1,
    questions: questions.map(([themes, answer]) => [themes, answer] as const),
    positions: { x: questions.map(([, , x]) => x), y: questions.map(([, , , y]) => y) },
  });
  return positionGaps(bank, priority, candidate(first!), candidate(second!));
}

describe('positionGaps', () => {
  it('donne la réponse, les positions dans l’ordre demandé et l’écart', () => {
    const questions: Question[] = [[['b'], 1, -2, 1]];
    expect(gapsOf(questions)).toEqual({ shared: 1, gaps: [{ questionId: 'q01', answer: 1, positions: [-2, 1], gap: 3, priority: false }] });
    expect(gapsOf(questions, ['y', 'x']).gaps[0]!.positions).toEqual([1, -2]);
  });

  it('tri : écart décroissant, puis sujet clé principal ou second, puis identifiant', () => {
    const { gaps } = gapsOf([
      [['b'], 0, 0, 1],
      [['b'], 0, 0, 2],
      [['c'], 0, 2, 0],
      [['b', 'a'], 0, 0, 2],
      [['a'], 0, 2, 0],
    ]);
    expect(gaps.map((g) => [g.questionId, g.gap, g.priority])).toEqual([
      ['q04', 2, true],
      ['q05', 2, true],
      ['q02', 2, false],
      ['q03', 2, false],
      ['q01', 1, false],
    ]);
  });

  it('cinq questions au plus ; `shared` compte aussi celles qui ne sont pas listées', () => {
    expect(MAX_POSITION_GAPS).toBe(5);
    const { gaps, shared } = gapsOf(Array.from({ length: 8 }, (): Question => [['b'], 1, -1, 1]));
    expect(gaps.map((g) => g.questionId)).toEqual(['q01', 'q02', 'q03', 'q04', 'q05']);
    expect(shared).toBe(8);
  });

  it('question passée, sans réponse ou position inconnue : jamais listée ni comptée', () => {
    expect(
      gapsOf([
        [['a'], 'skipped', -2, 2],
        [['a'], 'unanswered', -2, 2],
        [['a'], 1, null, 2],
        [['a'], 1, -2, null],
        [['a'], 1, null, null],
      ]),
    ).toEqual({ gaps: [], shared: 0 });
  });

  it('`shared` distingue « mêmes positions » de « rien à comparer »', () => {
    expect(gapsOf([[['a'], 1, 2, 2], [['b'], 0, -1, -1]])).toEqual({ gaps: [], shared: 2 });
    expect(gapsOf([[['a'], 1, 2, null]])).toEqual({ gaps: [], shared: 0 });
  });

  it('scores de deux résultats différents : erreur', () => {
    const one = resultOf({ themes: ['a'], priorities: 1, questions: [[['a'], 1]], positions: { x: [1] } });
    const two = resultOf({ themes: ['a'], priorities: 1, questions: [[['a'], 1], [['a'], 1]], positions: { x: [1, 1] } });
    expect(() => positionGaps(two.bank, two.priority, two.candidate('x'), one.candidate('x'))).toThrow(RangeError);
    expect(() => positionGaps(one.bank, one.priority, two.candidate('x'), two.candidate('x'))).toThrow(RangeError);
  });

  it('banques et réponses arbitraires : symétrie, contenu et tri', () => {
    const arbValue = fc.constantFrom<ScaleValue>(-2, -1, 0, 1, 2);
    const arbCell = fc.option(arbValue, { freq: 5 });
    const arbQuestion: fc.Arbitrary<Question> = fc.tuple(
      fc.uniqueArray(fc.constantFrom('a', 'b', 'c'), { minLength: 1, maxLength: 2 }),
      fc.oneof({ weight: 5, arbitrary: arbValue }, { weight: 1, arbitrary: fc.constantFrom<Answer>('skipped', 'unanswered') }),
      arbCell,
      arbCell,
    );
    fc.assert(
      fc.property(fc.array(arbQuestion, { minLength: 1, maxLength: 25 }), (questions) => {
        const { gaps, shared } = gapsOf(questions);
        const back = gapsOf(questions, ['y', 'x']);
        expect(back.shared).toBe(shared);
        expect(back.gaps).toEqual(gaps.map((g) => ({ ...g, positions: [g.positions[1], g.positions[0]] })));

        // Liste attendue, recalculée à partir du cas.
        const comparable = questions
          .map(([themes, answer, x, y], i) => ({ id: `q${String(i + 1).padStart(2, '0')}`, answer, x, y, priority: themes.includes('a') }))
          .filter((q) => typeof q.answer === 'number' && q.x !== null && q.y !== null);
        expect(shared).toBe(comparable.length);
        const rank = (q: (typeof comparable)[number]) => 10 * Math.abs(q.x! - q.y!) + (q.priority ? 1 : 0);
        const expected = comparable.filter((q) => q.x !== q.y).sort((q, r) => rank(r) - rank(q) || (q.id < r.id ? -1 : 1));
        expect(gaps.map((g) => g.questionId)).toEqual(expected.slice(0, MAX_POSITION_GAPS).map((q) => q.id));
      }),
      { numRuns: 300 },
    );
  });

  it.each<Mode>(['full', 'short'])('mode %s : aucune question du bloc d’Exemplarité', (mode) => {
    const bank = bankFromDataset(syntheticDatasetRules45(5, { candidates: 6 }));
    const priorities = ['t00', 't05', 't10'];
    const selection = selectQuestions(bank, mode, priorities);
    const block = new Set(selection.exemplarity.map((q) => q.id));
    expect(block.size).toBeGreaterThan(0);
    const answers = Array<Answer>(selectionSize(selection)).fill(2);
    const board = scoreCandidates({ bank, selection, state: { bankVersion: 1, mode, priorities, answers }, versionCount: 1 });
    const all = [...board.ranked, ...board.insufficient];
    const political = new Set(selection.items.map((i) => i.question.id));
    for (const other of all.slice(1)) {
      const { gaps, shared } = positionGaps(bank, new Set(selection.priorityIndices), all[0]!, other);
      expect(gaps.length).toBeGreaterThan(0);
      expect(shared).toBeLessThanOrEqual(political.size);
      for (const g of gaps) {
        expect(political.has(g.questionId)).toBe(true);
        expect(block.has(g.questionId)).toBe(false);
      }
    }
  });
});
