// @vitest-environment node
// Résumé d'un candidat (017, FR-002 à FR-004, SC-003 ; research.md R3 et R4).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { ScaleValue } from '../dataset';
import { cmp, ratio } from '../ratio';
import { subjectScores, type SubjectScore } from '../score';
import { signedScore } from '../score/concordance';
import type { Answer, Mode } from '../types';
import { resultOf } from './fixtures';
import { candidateSummary, SUMMARY_LIST_SIZE, type CandidateSummary } from './summary';

/** `share` : accord en proportion [numérateur, dénominateur], ou `null` sans score. */
type Line = readonly [share: readonly [number, number] | null, count?: number, priority?: boolean];

const subjects = (...lines: Line[]): SubjectScore[] =>
  lines.map(([share, count = 2, priority = false], themeIndex) => ({
    themeIndex,
    themeId: `t${themeIndex}`,
    priority,
    count,
    score: share && signedScore(ratio(2 * share[0] - share[1], share[1])),
  }));

const pct = (percent: number, count?: number, priority?: boolean): Line => [[percent, 100], count, priority];
const ids = (list: readonly SubjectScore[]) => list.map((s) => s.themeId);
const lists = ({ priorities, most, least }: CandidateSummary) => ({ priorities: ids(priorities), most: ids(most), least: ids(least) });

describe('candidateSummary', () => {
  it('trois sujets au plus par liste', () => expect(SUMMARY_LIST_SIZE).toBe(3));

  it.each<[string, Line[], string[], string[]]>([
    ['un sujet', [pct(20)], ['t0'], []],
    ['deux sujets', [pct(20), pct(70)], ['t1', 't0'], []],
    ['trois sujets', [pct(20), pct(70), pct(50)], ['t1', 't2', 't0'], []],
    ['quatre sujets', [pct(20), pct(70), pct(50), pct(60)], ['t1', 't3', 't2'], ['t0']],
    ['sept sujets', [pct(10), pct(70), pct(50), pct(60), pct(90), pct(30), pct(80)], ['t4', 't6', 't1'], ['t0', 't5', 't2']],
  ])('%s avec score', (_, lines, most, least) => {
    const summary = candidateSummary(subjects(...lines));
    expect(lists(summary)).toEqual({ priorities: [], most, least });
    expect(summary).toMatchObject({ flat: null, empty: false });
  });

  it('égalité : nombre de questions décroissant, puis ordre habituel, dans les deux listes', () => {
    const summary = candidateSummary(subjects(pct(80, 2), pct(80, 4), pct(80, 2), pct(20, 2), pct(20, 2), pct(20, 5), pct(20, 3)));
    expect(lists(summary)).toEqual({ priorities: [], most: ['t1', 't0', 't2'], least: ['t5', 't6', 't3'] });
  });

  it('un sujet au même pourcentage exact que le dernier des plus alignés n’est pas parmi les moins alignés', () => {
    const summary = candidateSummary(subjects(pct(90), pct(50), pct(50), pct(50), pct(50), pct(10)));
    expect(lists(summary)).toEqual({ priorities: [], most: ['t0', 't1', 't2'], least: ['t5'] });
    expect(candidateSummary(subjects(pct(90), pct(50), pct(50), pct(50))).least).toEqual([]);
  });

  it('l’ordre suit les fractions exactes, même à pourcentage affiché égal', () => {
    // 1/2 et 101/200 s'affichent tous deux 50 %.
    const summary = candidateSummary(subjects([[1, 2]], [[101, 200]], pct(90), pct(80)));
    expect(lists(summary)).toEqual({ priorities: [], most: ['t2', 't3', 't1'], least: ['t0'] });
  });

  it('sujets clés : tous, en ordre habituel, même sans score, et dans aucune autre liste', () => {
    const summary = candidateSummary(subjects(pct(10, 2, true), pct(40), [null, 1, true], pct(95, 3, true), pct(60)));
    expect(lists(summary)).toEqual({ priorities: ['t0', 't2', 't3'], most: ['t4', 't1'], least: [] });
    expect(summary.priorities[1]!.score).toBeNull();
  });

  it('tous les autres sujets au même pourcentage affiché : une seule ligne', () => {
    const summary = candidateSummary(subjects(pct(90, 2, true), [[1, 2]], [[101, 200]], [null, 1], pct(50)));
    expect(summary).toMatchObject({ most: [], least: [], flat: { percent: 50, count: 3 }, empty: false });
    expect(ids(summary.priorities)).toEqual(['t0']);
    expect(candidateSummary(subjects(pct(0), pct(0))).flat).toEqual({ percent: 0, count: 2 });
  });

  it('un seul autre sujet va dans les plus alignés, jamais dans `flat`', () => {
    expect(candidateSummary(subjects(pct(50), [null, 0]))).toMatchObject({ flat: null, most: [{ themeId: 't0' }], least: [] });
  });

  it('`empty` seulement si aucun sujet, clé ou non, n’a de score', () => {
    expect(candidateSummary(subjects([null, 1, true], [null, 0]))).toMatchObject({ most: [], least: [], flat: null, empty: true });
    expect(candidateSummary(subjects(pct(50, 2, true), [null, 0])).empty).toBe(false);
    expect(candidateSummary(subjects([null, 1, true], pct(50))).empty).toBe(false);
    expect(candidateSummary([])).toEqual({ priorities: [], most: [], least: [], flat: null, empty: true });
  });

  const THEMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
  const arbValue = fc.constantFrom<ScaleValue>(-2, -1, 0, 1, 2);
  const arbAnswer = fc.oneof({ weight: 6, arbitrary: arbValue }, { weight: 1, arbitrary: fc.constantFrom<Answer>('skipped', 'unanswered') });
  const arbQuestion = fc.record({
    themes: fc.uniqueArray(fc.constantFrom(...THEMES), { minLength: 1, maxLength: 2 }),
    answer: arbAnswer,
    position: fc.option(arbValue, { freq: 5 }),
  });
  const arbSubjects = fc
    .record({ questions: fc.array(arbQuestion, { minLength: 1, maxLength: 40 }), priorities: fc.integer({ min: 1, max: 5 }), mode: fc.constantFrom<Mode>('full', 'short') })
    .map(({ questions, priorities, mode }) => {
      const { bank, priority, candidate } = resultOf({
        themes: THEMES,
        priorities,
        mode,
        questions: questions.map((q) => [q.themes, q.answer] as const),
        positions: { cand: questions.map((q) => q.position) },
      });
      return subjectScores(bank, priority, candidate('cand').questions);
    });

  it('banques et réponses arbitraires : aucun sujet dans deux listes, moins alignés strictement sous les plus alignés', () => {
    fc.assert(
      fc.property(arbSubjects, (all) => {
        const summary = candidateSummary(all);
        const { priorities, most, least } = summary;
        const shown = ids([...priorities, ...most, ...least]);
        expect(new Set(shown).size).toBe(shown.length);
        expect(ids(priorities)).toEqual(ids(all.filter((s) => s.priority)));
        expect(Math.max(most.length, least.length)).toBeLessThanOrEqual(SUMMARY_LIST_SIZE);
        for (const s of [...most, ...least]) {
          expect(s.priority).toBe(false);
          expect(s.score).not.toBeNull();
        }
        for (const s of least) expect(cmp(s.score!.ratio, most.at(-1)!.score!.ratio)).toBe(-1);
        expect(summary.empty).toBe(all.every((s) => s.score === null));

        const others = all.filter((s) => !s.priority && s.score);
        const flat = others.length >= 2 && new Set(others.map((s) => s.score!.percent)).size === 1;
        expect(summary.flat).toEqual(flat ? { percent: others[0]!.score!.percent, count: others.length } : null);
        if (flat) expect([...most, ...least]).toEqual([]);
        else expect(most).toHaveLength(Math.min(SUMMARY_LIST_SIZE, others.length));
      }),
      { numRuns: 300 },
    );
  });
});
