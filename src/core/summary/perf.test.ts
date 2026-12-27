// @vitest-environment node
// Budget de la 017 (plan.md) : résumés, raisons et sujets de 22 candidats pour 100 questions.
import { describe, expect, it } from 'vitest';
import { syntheticBank } from '../bank/fixtures';
import { scoreCandidates, subjectScores } from '../score';
import { selectQuestions } from '../selection';
import { candidateSummary, unrankedReason } from './index';

describe('budget temps du résumé', () => {
  // La chauffe n'est pas comptée : elle mesure surtout la compilation du moteur JavaScript.
  const WARMUP_RUNS = 20;
  const MEASURED_RUNS = 31;

  it(`22 candidats et 100 questions en moins de 50 ms (médiane de ${MEASURED_RUNS} passages après chauffe)`, () => {
    const bank = syntheticBank();
    const priorities = ['t01', 't06', 't11', 't12', 't15'];
    const selection = selectQuestions(bank, 'full', priorities);
    const answers = selection.items.map((_, i) => ([-2, -1, 0, 1, 2, 'skipped'] as const)[i % 6]!);
    const board = scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities, answers }, versionCount: 1 });
    const all = [...board.ranked, ...board.insufficient];
    expect(all).toHaveLength(22);
    expect(selection.items).toHaveLength(100);

    const priority = new Set(selection.priorityIndices);
    const times: number[] = [];
    for (let run = 0; run < WARMUP_RUNS + MEASURED_RUNS; run++) {
      const started = performance.now();
      for (const c of all) {
        candidateSummary(subjectScores(bank, priority, c.questions));
        unrankedReason(c);
      }
      const elapsed = performance.now() - started;
      if (run >= WARMUP_RUNS) times.push(elapsed);
    }
    const median = times.sort((a, b) => a - b)[(MEASURED_RUNS - 1) / 2]!;
    console.info(`017 : résumés de ${all.length} candidats en ${median.toFixed(2)} ms`);
    expect(median).toBeLessThan(50);
  });
});
