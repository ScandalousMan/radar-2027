// @vitest-environment node
// Classement serré (017, FR-010 ; research.md R10).
import { describe, expect, it } from 'vitest';
import { ratio } from '../ratio';
import type { CandidateScore } from '../score';
import { signedScore } from '../score/concordance';
import { rankCandidates } from '../score/rank';
import { bandOf } from '../types';
import { resultOf } from './fixtures';
import { rankingTightness, TIGHT_RANKING_POINTS } from './tightness';

const model = resultOf({ themes: ['a'], priorities: 1, questions: [[['a'], 1], [['a'], 1]], positions: { x: [1, 1] } }).candidate('x');

/** Classement dont les scores globaux valent ces pourcentages (décimales admises au centième). */
const ranking = (...percents: number[]): readonly CandidateScore[] =>
  rankCandidates(
    percents.map((p, i) => {
      const global = signedScore(ratio(Math.round(p * 100) - 5000, 5000));
      return { ...model, candidate: { ...model.candidate, id: `c${i}` }, global, band: bandOf(global.percent) };
    }),
  );

describe('rankingTightness', () => {
  it('cinq points', () => expect(TIGHT_RANKING_POINTS).toBe(5));

  it.each<[string, number[], number]>([
    ['classement vide', [], 0],
    ['seul candidat', [70], 1],
    ['écart de cinq points', [70, 65], 2],
    ['écart de six points', [70, 64], 1],
    ['ex æquo', [70, 70, 50], 2],
    ['trois candidats en cinq points, premier compris', [70, 68, 65, 64], 3],
    ['écart mesuré avec le premier, pas de proche en proche', [70, 66, 62, 58], 2],
    ['écart affiché de cinq points, écart exact plus grand', [70.99, 65], 2],
    ['écart affiché de six points, écart exact plus petit', [70, 64.99], 1],
  ])('%s', (_, percents, closeCount) => {
    expect(rankingTightness(ranking(...percents)).closeCount).toBe(closeCount);
  });

  it.each<[number[], boolean]>([
    [[], false],
    [[39], false],
    [[40], true],
    [[59], true],
    [[59.99], true],
    [[60], false],
    [[59, 50, 40], true],
    [[60, 50, 40], false],
    [[59, 50, 39], false],
  ])('tous mitigés, scores %j : %s', (percents, allMixed) => {
    expect(rankingTightness(ranking(...percents)).allMixed).toBe(allMixed);
  });
});
