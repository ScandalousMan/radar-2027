// @vitest-environment node
// Raison d'un candidat non classé (017, FR-007 ; research.md R7).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ScaleValue } from '../dataset';
import { cmp, ratio } from '../ratio';
import { COVERAGE_THRESHOLD, type Answer } from '../types';
import { resultOf } from './fixtures';
import { unrankedReason } from './reason';

type Question = readonly [theme: string, answer: Answer, position: ScaleValue | null];

/** `a` est le seul sujet clé. */
function scoreOf(questions: readonly Question[]) {
  return resultOf({
    themes: ['a', 'b'],
    priorities: 1,
    questions: questions.map(([theme, answer]) => [[theme], answer] as const),
    positions: { cand: questions.map(([, , position]) => position) },
  }).candidate('cand');
}

/** `known` positions connues sur `answered` réponses. */
const partial = (known: number, answered: number) => scoreOf(Array.from({ length: answered }, (_, i): Question => ['a', 1, i < known ? 1 : null]));

describe('unrankedReason', () => {
  it('candidat classé : aucune raison', () => {
    const score = partial(3, 5);
    expect(score.status).toBe('ranked');
    expect(unrankedReason(score)).toBeNull();
  });

  it('aucune réponse par une valeur', () => {
    expect(unrankedReason(scoreOf([['a', 'skipped', 1], ['b', 'unanswered', null]]))).toEqual({ kind: 'no-answer' });
  });

  it('trop peu de positions connues, avant la raison des sujets clés', () => {
    expect(unrankedReason(scoreOf([['a', 1, null], ['a', 1, null], ['b', 1, 1], ['b', 'skipped', 1]]))).toEqual({ kind: 'too-few-positions', known: 1, answered: 3, required: 2 });
  });

  it('seuil atteint, mais aucun sujet clé n’a de score', () => {
    expect(unrankedReason(scoreOf([['a', 1, 1], ['b', 1, 1], ['b', 1, 1], ['b', 1, null]]))).toEqual({ kind: 'too-few-on-priorities', known: 3, answered: 4 });
  });

  it('sujet clé dont les questions ont été passées : même raison', () => {
    expect(unrankedReason(scoreOf([['a', 'skipped', 1], ['a', 'skipped', 1], ['b', 1, 1], ['b', 1, 1]]))).toEqual({ kind: 'too-few-on-priorities', known: 2, answered: 2 });
  });

  it.each([
    [1, 1],
    [2, 2],
    [3, 2],
    [5, 3],
    [84, 51],
  ])('%i réponses : %i positions requises', (answered, required) => {
    expect(unrankedReason(partial(required - 1, answered))).toEqual({ kind: 'too-few-positions', known: required - 1, answered, required });
    expect(unrankedReason(partial(required, answered))?.kind).not.toBe('too-few-positions');
  });

  it('`known ≥ required` équivaut au seuil du score, pour tout nombre de réponses jusqu’à 100', () => {
    const threshold = ratio(COVERAGE_THRESHOLD, 100);
    for (let answered = 1; answered <= 100; answered++) {
      const reason = unrankedReason(partial(0, answered));
      if (reason?.kind !== 'too-few-positions') throw new Error(`raison inattendue pour ${answered} réponses`);
      for (let known = 0; known <= answered; known++) expect(known >= reason.required, `${known} sur ${answered}`).toBe(cmp(ratio(known, answered), threshold) >= 0);
    }
  });

  it('raison `null` si et seulement si le candidat est classé ; nombres repris de la couverture', () => {
    const arbValue = fc.constantFrom<ScaleValue>(-2, -1, 0, 1, 2);
    const arbPosition = fc.option(arbValue, { freq: 2 });
    const arbQuestion: fc.Arbitrary<Question> = fc.tuple(fc.constantFrom('a', 'b'), fc.oneof(arbValue, fc.constant<Answer>('skipped')), arbPosition);
    fc.assert(
      fc.property(fc.array(arbQuestion, { minLength: 1, maxLength: 12 }), (questions) => {
        const score = scoreOf(questions);
        const reason = unrankedReason(score);
        expect(reason === null).toBe(score.status === 'ranked');
        if (reason === null) return;
        if (reason.kind === 'no-answer') {
          expect(score.coverage).toBeNull();
          return;
        }
        expect(reason).toMatchObject({ known: score.coverage!.known, answered: score.coverage!.answered });
        if (reason.kind === 'too-few-positions') expect(reason.known).toBeLessThan(reason.required);
        else expect(score.priority).toBeNull();
      }),
      { numRuns: 300 },
    );
  });
});
