// @vitest-environment node
// Positions par sujet (015, FR-012, FR-015, FR-019, FR-020) : exemples, seuils, ex æquo, erreurs, budget.
import { describe, expect, it } from 'vitest';
import type { BankVersion } from '../bank';
import { selectionOf, syntheticBank, tinyBank } from '../bank/fixtures';
import { ratio, type Ratio } from '../ratio';
import { scoreCandidates, type CandidateScore, type Score } from '../score';
import { signedScore } from '../score/concordance';
import type { Answer } from '../types';
import {
  AGREEMENT_GAP,
  BETWEEN_MAX,
  candidatePositions,
  closestTo,
  EXAMPLE_POSITION,
  gapCauseOf,
  RATHER_MAX,
  respondentPositions,
  sideOf,
  type CandidateThemePosition,
  type GapCause,
  type ThemePosition,
} from './index';

/** Score du premier candidat, toutes les questions de la banque étant posées dans l'ordre. */
function scoreFirst(bank: BankVersion, answers: readonly Answer[]): CandidateScore {
  const selection = selectionOf(bank, bank.questions.map((q) => q.id), 'full', [0]);
  const board = scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities: [bank.themes[0]!.id], answers }, versionCount: 1 });
  return [...board.ranked, ...board.insufficient].find((c) => c.candidate.id === bank.candidates[0]!.id)!;
}

/** Cause donnée pour le thème 0. */
function causeOf(bank: BankVersion, answers: readonly Answer[]): GapCause | null {
  const c = scoreFirst(bank, answers);
  return gapCauseOf(respondentPositions(bank, c.questions)[0]!, candidatePositions(bank, c.questions)[0]!, c.themes[0]!.score);
}

const mine = (value: Ratio | null, themeIndex = 0): ThemePosition => ({ themeIndex, count: value ? 2 : 0, value });
const theirs = (value: Ratio | null, respondentCommon: Ratio | null, opposed = false, themeIndex = 0): CandidateThemePosition => ({ themeIndex, count: value ? 2 : 0, value, respondentCommon, opposed });
/** Accord exact donné en proportion (0 à 1), ramené à la valeur signée du score. */
const agreement = (num: number, den: number): Score => signedScore(ratio(2 * num - den, den));

describe('respondentPositions et candidatePositions (FR-012)', () => {
  it('EXAMPLE_POSITION : valeurs publiées reproduites par le code', () => {
    const { bank, selection, state, expected } = EXAMPLE_POSITION;
    const board = scoreCandidates({ bank, selection, state, versionCount: 1 });
    const c = [...board.ranked, ...board.insufficient][0]!;
    const respondent = respondentPositions(bank, c.questions)[0]!;
    const candidate = candidatePositions(bank, c.questions)[0]!;
    expect(respondent).toEqual({ themeIndex: 0, ...expected.respondent });
    expect(candidate).toEqual({ themeIndex: 0, ...expected.candidate });
    expect(sideOf(respondent.value!)).toEqual(expected.respondentSide);
    expect(sideOf(candidate.value!)).toEqual(expected.candidateSide);
    expect(c.themes[0]!.score!.percent).toBe(expected.agreementPercent);
    expect(gapCauseOf(respondent, candidate, c.themes[0]!.score)).toBe(expected.gapCause);
  });

  it('oriente chaque réponse selon la polarité', () => {
    const bank = tinyBank(['a'], [['q1', ['a']], ['q2', ['a'], '-']], { c: [[2, 'p'], [2, 'p']] });
    const { questions } = scoreFirst(bank, [2, -2]);
    expect(respondentPositions(bank, questions)[0]!.value).toEqual(ratio(1));
    expect(candidatePositions(bank, questions)[0]!.value).toEqual(ratio(0));
  });

  it('une entrée par thème, en ordre canonique ; inconnue sous deux questions', () => {
    const bank = tinyBank(['a', 'b', 'd'], [['q1', ['a']], ['q2', ['a']], ['q3', ['b']]], { c: [[1, 'p'], null, [1, 'p']] });
    const { questions } = scoreFirst(bank, [1, 0, 2]);
    expect(respondentPositions(bank, questions)).toEqual([
      { themeIndex: 0, count: 2, value: ratio(1, 4) },
      { themeIndex: 1, count: 1, value: null },
      { themeIndex: 2, count: 0, value: null },
    ]);
    expect(candidatePositions(bank, questions)).toEqual([
      { themeIndex: 0, count: 1, value: null, respondentCommon: null, opposed: false },
      { themeIndex: 1, count: 1, value: null, respondentCommon: null, opposed: false },
      { themeIndex: 2, count: 0, value: null, respondentCommon: null, opposed: false },
    ]);
  });

  it('un accord peut être connu quand la position ne l’est pas (thème secondaire)', () => {
    const bank = tinyBank(['a', 'b'], [['q1', ['a']], ['q2', ['b', 'a']]], { c: [[1, 'p'], [1, 'p']] });
    const c = scoreFirst(bank, [1, 1]);
    expect(c.themes[0]!.score).not.toBeNull();
    expect(candidatePositions(bank, c.questions)[0]!.value).toBeNull();
  });

  it('refuse une question absente de la banque', () => {
    const { questions } = scoreFirst(EXAMPLE_POSITION.bank, [1, 1, 1, 1]);
    const other = tinyBank(['a'], [['autre', ['a']]], { c: [null] });
    expect(() => respondentPositions(other, questions)).toThrow(RangeError);
    expect(() => candidatePositions(other, questions)).toThrow(RangeError);
  });
});

describe('closestTo (FR-015)', () => {
  it('rend le plus proche, puis tous les ex æquo, exactement', () => {
    expect(closestTo([ratio(0)], [[ratio(1, 2)], [ratio(-1, 3)], [ratio(1)]])).toEqual([1]);
    // 1/3 et −1/3 autour de 0, puis deux fractions égales écrites différemment.
    expect(closestTo([ratio(0)], [[ratio(1, 3)], [ratio(1)], [ratio(-1, 3)], [ratio(2, 6)]])).toEqual([0, 2, 3]);
  });

  it('distance euclidienne, et non de Manhattan', () => {
    // Manhattan : 0,8 contre 0,7 ; euclidienne : √0,32 contre √0,49.
    expect(closestTo([ratio(0), ratio(0)], [[ratio(2, 5), ratio(2, 5)], [ratio(7, 10), ratio(0)]])).toEqual([0]);
  });

  it('trois sujets, à poids égal', () => {
    const from = [ratio(0), ratio(0), ratio(0)];
    expect(closestTo(from, [[ratio(1, 2), ratio(0), ratio(0)], [ratio(0), ratio(0), ratio(-1, 2)], [ratio(0), ratio(1), ratio(0)]])).toEqual([0, 1]);
  });

  it('aucun point : liste vide', () => {
    expect(closestTo([ratio(0)], [])).toEqual([]);
  });

  it('dimensions différentes : RangeError, même sur un point qui n’est pas le premier', () => {
    expect(() => closestTo([ratio(0)], [[ratio(0), ratio(0)]])).toThrow(RangeError);
    expect(() => closestTo([ratio(0), ratio(0)], [[ratio(0), ratio(0)], [ratio(0)]])).toThrow(RangeError);
  });
});

describe('sideOf (FR-020)', () => {
  it('publie les seuils', () => {
    expect([BETWEEN_MAX, RATHER_MAX, AGREEMENT_GAP]).toEqual([20, 60, 20]);
  });

  it.each([
    [ratio(0), { degree: 'between' }],
    [ratio(1, 5), { degree: 'between' }],
    [ratio(-1, 5), { degree: 'between' }],
    [ratio(201, 1000), { degree: 'rather', pole: 'positive' }],
    [ratio(-201, 1000), { degree: 'rather', pole: 'negative' }],
    [ratio(3, 5), { degree: 'rather', pole: 'positive' }],
    [ratio(-3, 5), { degree: 'rather', pole: 'negative' }],
    [ratio(601, 1000), { degree: 'clearly', pole: 'positive' }],
    [ratio(-601, 1000), { degree: 'clearly', pole: 'negative' }],
    [ratio(1), { degree: 'clearly', pole: 'positive' }],
    [ratio(-1), { degree: 'clearly', pole: 'negative' }],
  ])('%o', (value, side) => {
    expect(sideOf(value)).toEqual(side);
  });
});

describe('gapCauseOf (FR-019)', () => {
  const half = ratio(1, 2);

  it('null à 20 points exactement, cause juste au-delà', () => {
    // Positions identiques : proximité de 100 %.
    expect(gapCauseOf(mine(half), theirs(half, half, true), agreement(80, 100))).toBeNull();
    expect(gapCauseOf(mine(half), theirs(half, half, true), agreement(799, 1000))).toBe('opposed-answers');
    expect(gapCauseOf(mine(half), theirs(half, half), agreement(799, 1000))).toBe('secondary-questions');
    // Mêmes seuils entre les deux positions affichées, l'écart sur les questions communes étant sous le seuil.
    expect(gapCauseOf(mine(half), theirs(half, ratio(-1, 2)), agreement(80, 100))).toBeNull();
    expect(gapCauseOf(mine(half), theirs(half, ratio(-1, 2)), agreement(799, 1000))).toBe('unknown-positions');
  });

  it('les questions communes passent avant les positions affichées', () => {
    expect(gapCauseOf(mine(half), theirs(half, half, true), agreement(0, 1))).toBe('opposed-answers');
  });

  it('jamais quand l’accord dépasse la proximité', () => {
    expect(gapCauseOf(mine(ratio(-1)), theirs(ratio(1), ratio(-1), true), agreement(1, 1))).toBeNull();
  });

  it('null si une position ou l’accord est inconnu', () => {
    expect(gapCauseOf(mine(null), theirs(half, half, true), agreement(0, 1))).toBeNull();
    expect(gapCauseOf(mine(half), theirs(null, null), agreement(0, 1))).toBeNull();
    expect(gapCauseOf(mine(half), theirs(half, half, true), null)).toBeNull();
  });

  it('sujets différents : RangeError, même si une valeur est inconnue', () => {
    expect(() => gapCauseOf(mine(half, 0), theirs(half, half, false, 1), agreement(1, 2))).toThrow(RangeError);
    expect(() => gapCauseOf(mine(null, 0), theirs(null, null, false, 1), null)).toThrow(RangeError);
  });

  it('réponses opposées qui se compensent', () => {
    const bank = tinyBank(['a'], [['q1', ['a']], ['q2', ['a']]], { c: [[2, 'p'], [-2, 'p']] });
    expect(causeOf(bank, [-2, 2])).toBe('opposed-answers');
  });

  it('accord abaissé par les seules questions de thème secondaire', () => {
    const bank = tinyBank(['a', 'b'], [['q1', ['a']], ['q2', ['a']], ['q3', ['b', 'a']], ['q4', ['b', 'a']]], { c: [[1, 'p'], [1, 'p'], [2, 'p'], [2, 'p']] });
    expect(causeOf(bank, [1, 1, -2, -2])).toBe('secondary-questions');
  });

  it('position affichée du répondant déplacée par des questions inconnues du candidat', () => {
    const bank = tinyBank(['a'], [['q1', ['a']], ['q2', ['a']], ['q3', ['a']], ['q4', ['a']]], { c: [[2, 'p'], [2, 'p'], null, null] });
    expect(causeOf(bank, [-2, -2, 2, 2])).toBe('unknown-positions');
    // Position du candidat connue partout : plus d'écart inexpliqué.
    expect(causeOf(bank, [-2, -2, 'skipped', 'skipped'])).toBeNull();
  });
});

describe('budget temps', () => {
  // Les premiers passages mesurent surtout la compilation du moteur JavaScript, que les tests lancés en
  // parallèle retardent : sur les machines de CI, la médiane des 9 premiers va de 0,8 à 6,7 ms, celle de
  // 51 passages après 50 de chauffe de 0,3 à 1,0 ms. La chauffe n'est donc pas comptée.
  const WARMUP_RUNS = 50;
  const MEASURED_RUNS = 51;

  it(`positions, plus proches et causes de 22 candidats en moins de 5 ms (médiane de ${MEASURED_RUNS} passages après chauffe)`, () => {
    const bank = syntheticBank();
    const ids = bank.questions.filter((_, i) => i % 3 === 0).slice(0, 100).map((q) => q.id);
    const selection = selectionOf(bank, ids, 'full', [0, 1, 2]);
    const answers = ids.map((_, i) => ([-2, -1, 0, 1, 2] as const)[(i * 3) % 5]!);
    const board = scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities: ['t00', 't01', 't02'], answers }, versionCount: 1 });
    const all = [...board.ranked, ...board.insufficient];
    expect(all).toHaveLength(22);
    const times: number[] = [];
    for (let run = 0; run < WARMUP_RUNS + MEASURED_RUNS; run++) {
      const started = performance.now();
      const me = respondentPositions(bank, all[0]!.questions);
      const known = [0, 1, 2].filter((t) => me[t]!.value);
      const points: Ratio[][] = [];
      for (const c of all) {
        const positions = candidatePositions(bank, c.questions);
        positions.forEach((p, t) => {
          if (p.value) sideOf(p.value);
          gapCauseOf(me[t]!, p, c.themes[t]!.score);
        });
        const point = known.map((t) => positions[t]!.value);
        if (point.every((v) => v !== null)) points.push(point);
      }
      closestTo(known.map((t) => me[t]!.value!), points);
      const elapsed = performance.now() - started;
      if (run >= WARMUP_RUNS) times.push(elapsed);
      expect(points.length).toBeGreaterThan(0);
    }
    const median = times.sort((a, b) => a - b)[MEASURED_RUNS >> 1]!;
    console.info(`015 : positions de 22 candidats en ${median.toFixed(2)} ms`);
    expect(median).toBeLessThan(5);
  });
});
