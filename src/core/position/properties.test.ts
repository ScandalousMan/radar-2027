// @vitest-environment node
// Invariants des positions (015, data-model § 2), sur des banques fictives aux deux polarités.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, type BankVersion } from '../bank';
import { selectionOf, syntheticDataset, syntheticDatasetRules45 } from '../bank/fixtures';
import type { MainDataset, Polarity, PositionCell, ScaleValue } from '../dataset';
import { add, cmp, div, equals, mul, ONE, ratio, sub, ZERO, type Ratio } from '../ratio';
import { scoreCandidates, type CandidateScore, type Scoreboard } from '../score';
import { selectQuestions } from '../selection';
import type { Answer } from '../types';
import { candidatePositions, closestTo, gapCauseOf, respondentPositions, sideOf, type GapCause } from './index';

const THEMES = 3;
const PER_THEME = 6;
const COUNT = THEMES * PER_THEME;
const BASE = syntheticDataset({ themes: THEMES, perTheme: PER_THEME, candidates: 3 });

const arbValue = fc.constantFrom<ScaleValue>(-2, -1, 0, 1, 2);
const arbAnswer = fc.oneof({ weight: 5, arbitrary: arbValue }, { weight: 1, arbitrary: fc.constantFrom<Answer>('skipped', 'unanswered') });
const arbCell = fc.oneof({ weight: 4, arbitrary: arbValue.map((v): PositionCell => [v, 'p']) }, { weight: 1, arbitrary: fc.constant<PositionCell>(null) });
const row = <T>(arb: fc.Arbitrary<T>) => fc.array(arb, { minLength: COUNT, maxLength: COUNT });

type Case = { readonly polarities: readonly Polarity[]; readonly answers: readonly Answer[]; readonly cells: readonly (readonly PositionCell[])[] };
const arbCase: fc.Arbitrary<Case> = fc.record({
  polarities: row(fc.constantFrom<Polarity>('+', '-')),
  answers: row(arbAnswer),
  cells: fc.array(row(arbCell), { minLength: 3, maxLength: 3 }),
});

function bankOf(polarities: readonly Polarity[], cells: Case['cells']): BankVersion {
  const ds: MainDataset = {
    ...BASE,
    questions: BASE.questions.map((q, i) => ({ ...q, polarity: polarities[i]! })),
    positions: Object.fromEntries(BASE.candidates.map((c, k) => [c.id, [...cells[k]!]])),
  };
  return bankFromDataset(ds);
}

const everyone = (board: Scoreboard): CandidateScore[] => [...board.ranked, ...board.insufficient].sort((a, b) => (a.candidate.id < b.candidate.id ? -1 : 1));

function scoresOf(bank: BankVersion, answers: readonly Answer[]): CandidateScore[] {
  const selection = selectionOf(bank, bank.questions.map((q) => q.id), 'full', [0]);
  return everyone(scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities: ['t00'], answers }, versionCount: 1 }));
}

const abs = (x: Ratio) => (x.num < 0n ? sub(ZERO, x) : x);
const opposite = (x: Ratio | null) => (x ? sub(ZERO, x) : null);
/** Proximité et accord en proportion, recalculés ici indépendamment du module. */
const exceeds = (a: Ratio, b: Ratio, signedAgreement: Ratio) => cmp(sub(sub(ONE, div(abs(sub(a, b)), ratio(2))), div(add(signedAgreement, ONE), ratio(2))), ratio(1, 5)) > 0;

describe('propriétés des positions (data-model § 2)', () => {
  it('valeur dans [−1, +1], connue si et seulement si deux questions ; accord connu dès que la position l’est', () => {
    fc.assert(
      fc.property(arbCase, ({ polarities, answers, cells }) => {
        const bank = bankOf(polarities, cells);
        for (const c of scoresOf(bank, answers)) {
          const mine = respondentPositions(bank, c.questions);
          const theirs = candidatePositions(bank, c.questions);
          expect(mine.map((p) => p.themeIndex)).toEqual([0, 1, 2]);
          expect(theirs.map((p) => p.themeIndex)).toEqual([0, 1, 2]);
          for (const p of [...mine, ...theirs]) {
            expect(p.value !== null).toBe(p.count >= 2);
            if (p.value) expect(cmp(abs(p.value), ONE)).toBeLessThanOrEqual(0);
          }
          theirs.forEach((p, t) => {
            expect(p.respondentCommon !== null).toBe(p.value !== null);
            expect(p.count).toBeLessThanOrEqual(mine[t]!.count);
            if (p.value) expect(c.themes[t]!.score).not.toBeNull();
          });
        }
      }),
      { numRuns: 200 },
    );
  });

  it('inverser toutes les polarités change le signe, pas l’opposition', () => {
    fc.assert(
      fc.property(arbCase, ({ polarities, answers, cells }) => {
        const bank = bankOf(polarities, cells);
        const flipped = bankOf(polarities.map((p) => (p === '+' ? '-' : '+')), cells);
        const other = scoresOf(flipped, answers);
        scoresOf(bank, answers).forEach((c, k) => {
          const back = other[k]!.questions;
          expect(respondentPositions(flipped, back)).toEqual(respondentPositions(bank, c.questions).map((p) => ({ ...p, value: opposite(p.value) })));
          expect(candidatePositions(flipped, back)).toEqual(candidatePositions(bank, c.questions).map((p) => ({ ...p, value: opposite(p.value), respondentCommon: opposite(p.respondentCommon) })));
        });
      }),
      { numRuns: 200 },
    );
  });

  it('une question passée ou non donnée ne compte pas ; la position du répondant ne dépend pas du candidat', () => {
    fc.assert(
      fc.property(arbCase, ({ polarities, answers, cells }) => {
        const bank = bankOf(polarities, cells);
        const scores = scoresOf(bank, answers);
        for (const c of scores) {
          const kept = c.questions.filter((q) => typeof q.answer === 'number');
          expect(respondentPositions(bank, kept)).toEqual(respondentPositions(bank, c.questions));
          expect(candidatePositions(bank, kept)).toEqual(candidatePositions(bank, c.questions));
          expect(respondentPositions(bank, c.questions)).toEqual(respondentPositions(bank, scores[0]!.questions));
        }
      }),
      { numRuns: 200 },
    );
  });

  it('une question de thème secondaire ne change pas la position sur ce thème', () => {
    fc.assert(
      fc.property(arbCase, row(arbAnswer), fc.integer({ min: 0, max: THEMES - 1 }), ({ polarities, answers, cells }, others, t) => {
        const bank = bankOf(polarities, cells);
        const changed = answers.map((a, i) => (bank.questions[i]!.themeIndices[0] === t ? a : others[i]!));
        const after = scoresOf(bank, changed);
        scoresOf(bank, answers).forEach((c, k) => {
          expect(respondentPositions(bank, after[k]!.questions)[t]).toEqual(respondentPositions(bank, c.questions)[t]);
          expect(candidatePositions(bank, after[k]!.questions)[t]).toEqual(candidatePositions(bank, c.questions)[t]);
        });
      }),
      { numRuns: 200 },
    );
  });

  it('mêmes réponses que le candidat : même position sur les questions communes, sans opposition ni avertissement', () => {
    fc.assert(
      fc.property(arbCase, ({ polarities, answers, cells }) => {
        const bank = bankOf(polarities, cells);
        const same = answers.map((a, i) => cells[0]![i]?.[0] ?? a);
        const c = scoresOf(bank, same)[0]!;
        const mine = respondentPositions(bank, c.questions);
        candidatePositions(bank, c.questions).forEach((p, t) => {
          expect(p.respondentCommon).toEqual(p.value);
          expect(p.opposed).toBe(false);
          expect(gapCauseOf(mine[t]!, p, c.themes[t]!.score)).toBeNull();
        });
      }),
      { numRuns: 200 },
    );
  });

  it('une réponse d’Exemplarité ne change aucune position', () => {
    const base = syntheticDatasetRules45(5, { candidates: 3 });
    const bank = bankFromDataset({ ...base, questions: base.questions.map((q, i) => ({ ...q, polarity: i % 3 === 0 ? '-' : '+' })) });
    const priorities = ['t00', 't05', 't10'];
    const selection = selectQuestions(bank, 'full', priorities);
    const n = selection.exemplarity.length;
    expect(n).toBeGreaterThan(0);
    const block = fc.array(arbAnswer, { minLength: n, maxLength: n });
    fc.assert(
      fc.property(fc.infiniteStream(arbAnswer), block, block, (stream, a, b) => {
        const political = [...stream.take(selection.items.length)];
        const positions = (ex: readonly Answer[]) =>
          everyone(scoreCandidates({ bank, selection, state: { bankVersion: 1, mode: 'full', priorities, answers: [...political, ...ex] }, versionCount: 1 })).map((c) => [respondentPositions(bank, c.questions), candidatePositions(bank, c.questions)]);
        expect(positions(b)).toEqual(positions(a));
      }),
      { numRuns: 30 },
    );
  });
});

describe('propriétés de gapCauseOf (FR-019)', () => {
  it('cause donnée si et seulement si un des deux seuils est dépassé ; chaque cause est justifiée ; les trois sont couvertes', () => {
    const seen = new Map<GapCause | null, number>();
    fc.assert(
      fc.property(arbCase, ({ polarities, answers, cells }) => {
        const bank = bankOf(polarities, cells);
        for (const c of scoresOf(bank, answers)) {
          const mine = respondentPositions(bank, c.questions);
          candidatePositions(bank, c.questions).forEach((p, t) => {
            const agreement = c.themes[t]!.score;
            const cause = gapCauseOf(mine[t]!, p, agreement);
            seen.set(cause, (seen.get(cause) ?? 0) + 1);
            if (!p.value || !p.respondentCommon || !mine[t]!.value || !agreement) {
              expect(cause).toBeNull();
              return;
            }
            const common = exceeds(p.respondentCommon, p.value, agreement.ratio);
            const shown = exceeds(mine[t]!.value, p.value, agreement.ratio);
            expect(cause !== null).toBe(common || shown);
            expect(cause === 'unknown-positions').toBe(!common && shown);
            if (cause === 'opposed-answers') expect(p.opposed).toBe(true);
            // Questions répondues et connues du candidat dont `t` est le thème secondaire.
            const secondary = c.questions.some((q) => 'concordance' in q && bank.questionById.get(q.questionId)!.themeIndices[1] === t);
            if (cause === 'secondary-questions') expect([p.opposed, secondary]).toEqual([false, true]);
            // Position du candidat connue partout où le répondant a répondu sur ce thème principal.
            if (p.count === mine[t]!.count) expect(cause).not.toBe('unknown-positions');
          });
        }
      }),
      { numRuns: 500, seed: 15 },
    );
    for (const cause of [null, 'opposed-answers', 'secondary-questions', 'unknown-positions'] as const) expect(seen.get(cause) ?? 0).toBeGreaterThan(0);
  });
});

describe('propriétés de closestTo et sideOf', () => {
  const arbRatio = fc.tuple(fc.integer({ min: -12, max: 12 }), fc.constantFrom(12, 24, 36)).map(([n, d]) => ratio(n, d));
  const arbPoints = fc.integer({ min: 1, max: 3 }).chain((dim) => {
    const point = fc.array(arbRatio, { minLength: dim, maxLength: dim });
    return fc.tuple(point, fc.array(point, { minLength: 1, maxLength: 22 }));
  });
  const squared = (a: readonly Ratio[], b: readonly Ratio[]) => a.reduce((sum, x, i) => add(sum, mul(sub(x, b[i]!), sub(x, b[i]!))), ZERO);

  it('exactement les points à la distance minimale, en ordre croissant', () => {
    fc.assert(
      fc.property(arbPoints, ([from, points]) => {
        const closest = closestTo(from, points);
        expect(closest.length).toBeGreaterThan(0);
        const best = squared(from, points[closest[0]!]!);
        const expected = points.flatMap((p, i) => (equals(squared(from, p), best) ? [i] : []));
        expect(closest).toEqual(expected);
        for (const p of points) expect(cmp(best, squared(from, p))).toBeLessThanOrEqual(0);
      }),
      { numRuns: 300 },
    );
  });

  it('le côté opposé a le même degré et l’autre pôle', () => {
    fc.assert(
      fc.property(arbRatio, (value) => {
        const side = sideOf(value);
        const mirror = sideOf(sub(ZERO, value));
        expect(mirror.degree).toBe(side.degree);
        if (side.degree !== 'between' && mirror.degree !== 'between') expect(new Set([side.pole, mirror.pole])).toEqual(new Set(['negative', 'positive']));
      }),
    );
  });
});
