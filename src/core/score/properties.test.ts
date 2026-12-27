// @vitest-environment node
// SC-005 : plafond strict, bande « très aligné » impossible sans P ≥ 80, partition, déterminisme.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { bankFromDataset } from '../bank';
import { syntheticBank, syntheticDatasetRules45 } from '../bank/fixtures';
import { selectQuestions, selectionSize } from '../selection';
import { StateError, type Answer, type Mode, type ResultState } from '../types';
import { scoreCandidates } from './score';
import { subjectScores } from './themes';
import type { ThemeScore } from './types';

const bank = syntheticBank();
const themeIds = bank.themes.map((t) => t.id);
const arbAnswer = fc.constantFrom<Answer>(-2, -1, 0, 1, 2, 'skipped', 'unanswered');

const arbInput = fc
  .tuple(fc.constantFrom<Mode>('full', 'short'), fc.uniqueArray(fc.constantFrom(...themeIds), { minLength: 3, maxLength: 5 }), fc.infiniteStream(arbAnswer))
  .map(([mode, priorities, stream]) => {
    const selection = selectQuestions(bank, mode, priorities);
    const answers = [...stream.take(selection.items.length)];
    const state: ResultState = { bankVersion: 1, mode, priorities, answers };
    return { selection, state };
  });

describe('propriétés du score (SC-005)', () => {
  it('plafond strict, bandes, partition, détail complet, déterminisme', () => {
    fc.assert(
      fc.property(arbInput, ({ selection, state }) => {
        const board = scoreCandidates({ bank, selection, state, versionCount: 1 });
        expect(board.ranked.length + board.insufficient.length).toBe(bank.candidates.length);
        for (const c of board.ranked) {
          expect(c.global!.percent).toBeLessThanOrEqual(c.priority!.percent);
          expect(c.global!.percent).toBeLessThanOrEqual(c.weighted!.percent);
          if (c.band === 'very-aligned') expect(c.priority!.percent).toBeGreaterThanOrEqual(80);
          expect(c.coverage!.percent).toBeGreaterThanOrEqual(60);
        }
        for (const c of [...board.ranked, ...board.insufficient]) expect(c.questions).toHaveLength(selection.items.length);
        expect(scoreCandidates({ bank, selection, state, versionCount: 1 })).toEqual(board);
      }),
      { numRuns: 100 },
    );
  });

  it('réponses majoritairement numériques : des candidats sont classés', () => {
    const selection = selectQuestions(bank, 'full', ['t00', 't05', 't10']);
    const answers = selection.items.map((_, i) => ([-2, -1, 0, 1, 2] as const)[i % 5]!);
    const board = scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities: ['t00', 't05', 't10'], answers }, versionCount: 1 });
    expect(board.ranked.length).toBeGreaterThan(0);
  });
});

describe('scores par sujet dans les deux modes (017, SC-001, FR-005)', () => {
  it('égaux aux lignes de sujet du score : toutes en mode complet, celles des sujets clés en mode court', () => {
    fc.assert(
      fc.property(arbInput, ({ selection, state }) => {
        const board = scoreCandidates({ bank, selection, state, versionCount: 1 });
        const priority = new Set(selection.priorityIndices);
        for (const c of [...board.ranked, ...board.insufficient]) {
          const subjects = subjectScores(bank, priority, c.questions);
          expect(subjects.map((s) => s.themeId)).toEqual(themeIds);
          const shown = state.mode === 'full' ? subjects : subjects.filter((s) => s.priority);
          expect(shown.map((s): ThemeScore => ({ kind: 'theme', ...s }))).toEqual(c.themes.filter((t) => t.kind === 'theme'));
        }
      }),
      { numRuns: 50 },
    );
  });
});

describe('score indépendant du bloc d’Exemplarité (011 T043, FR-014)', () => {
  const bank5 = bankFromDataset(syntheticDatasetRules45(5, { candidates: 6 }));
  const bank4 = bankFromDataset(syntheticDatasetRules45(4, { candidates: 6 }));
  const arb = fc.tuple(
    fc.constantFrom<Mode>('full', 'short'),
    fc.uniqueArray(fc.constantFrom(...themeIds), { minLength: 3, maxLength: 5 }),
    fc.infiniteStream(arbAnswer),
    fc.infiniteStream(arbAnswer),
    fc.infiniteStream(arbAnswer),
  );

  it('changer toute réponse du bloc ne change aucun champ ; même classement que sans bloc', () => {
    fc.assert(
      fc.property(arb, ([mode, priorities, political, blockA, blockB]) => {
        const selection = selectQuestions(bank5, mode, priorities);
        const n = selection.exemplarity.length;
        expect(n).toBeGreaterThan(0);
        const base = [...political.take(selection.items.length)];
        const board = (block: Answer[]) => scoreCandidates({ bank: bank5, selection, state: { bankVersion: 1, mode, priorities, answers: [...base, ...block] }, versionCount: 1 });
        const a = board([...blockA.take(n)]);
        expect(board([...blockB.take(n)])).toEqual(a);
        const without = scoreCandidates({ bank: bank4, selection: selectQuestions(bank4, mode, priorities), state: { bankVersion: 1, mode, priorities, answers: base }, versionCount: 1 });
        expect(a).toEqual(without);
      }),
      { numRuns: 100 },
    );
  });

  it('réponses du bloc absentes ou invalides : StateError', () => {
    const priorities = ['t00', 't05', 't10'];
    const selection = selectQuestions(bank5, 'short', priorities);
    const answers: Answer[] = Array<Answer>(selectionSize(selection)).fill(1);
    const run = (a: Answer[]) => () => scoreCandidates({ bank: bank5, selection, state: { bankVersion: 1, mode: 'short', priorities, answers: a }, versionCount: 1 });
    expect(run(answers)).not.toThrow();
    expect(run(answers.slice(0, selection.items.length))).toThrow(StateError);
    expect(run([...answers.slice(0, -1), 3 as never])).toThrow(StateError);
  });
});
