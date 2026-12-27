// @vitest-environment node
// Contrat d'export de `@/core` (contracts/core-api.md), consommé par les fonctionnalités 004 et 005.
import { describe, expect, expectTypeOf, it } from 'vitest';
import * as core from '@/core';
import type { Answer, BankVersion, CandidateScore, CandidateSummary, CandidateThemePosition, DecodeResult, DecodedHeader, ExemplarityReport, GapCause, Mode, PositionGaps, QuestionScore, RankingTightness, Ratio, ResultState, Score, Scoreboard, Selection, SideOf, SubjectScore, ThemePosition, UnrankedReason } from '@/core';

describe('API publique de src/core', () => {
  it('fonctions et constantes exportées', () => {
    expectTypeOf(core.selectQuestions).toEqualTypeOf<(bank: BankVersion, mode: Mode, priorities: readonly string[]) => Selection>();
    expectTypeOf(core.scoreCandidates).parameter(0).toMatchTypeOf<{ bank: BankVersion; selection: Selection; state: ResultState; versionCount: number }>();
    expectTypeOf(core.scoreCandidates).returns.toEqualTypeOf<Scoreboard>();
    expectTypeOf(core.encodeFragment).toEqualTypeOf<(state: ResultState, bank: BankVersion) => string>();
    expectTypeOf(core.decodeHeader).toEqualTypeOf<(fragment: string, versionCount: number) => DecodeResult<DecodedHeader>>();
    expectTypeOf(core.decodeFragment).toEqualTypeOf<(fragment: string, bank: BankVersion) => DecodeResult<ResultState>>();
    expectTypeOf(core.expectedPayloadLength).toEqualTypeOf<(selectionSize: number) => number>();
    expectTypeOf(core.normalizePriorities).toEqualTypeOf<(bank: BankVersion, ids: readonly string[]) => readonly string[]>();

    expectTypeOf(core.exemplarityReport).toEqualTypeOf<(bank: BankVersion, selection: Pick<Selection, 'items' | 'exemplarity'>, answers: readonly Answer[]) => ExemplarityReport>();

    for (const fn of [core.exemplarityReport, core.selectionSize, core.selectQuestions, core.computeQuotas, core.scoreCandidates, core.encodeFragment, core.decodeHeader, core.decodeFragment, core.bankFromDataset, core.normalizePriorities])
      expect(typeof fn).toBe('function');
    expect(core.TARGET_COUNT).toEqual({ full: 100, short: 25 });
    expect([core.MIN_PRIORITIES, core.MAX_PRIORITIES]).toEqual([3, 5]);
    expect(core.EXAMPLE_A.expected.global.percent).toBe(62);
    expect(core.EXAMPLE_B.expected.global.percent).toBe(50);
    expect(core.FRAGMENT_FULL_EXAMPLE.fragment).toMatch(/^#1\./);
    expect(core.FRAGMENT_SHORT_EXAMPLE.fragment).toMatch(/^#1\./);
    expect(new core.StateError('bad-mode')).toBeInstanceOf(Error);
    expect(new core.BankError('too-many-themes').code).toBe('too-many-themes');
  });

  it('positions par sujet (015)', () => {
    expectTypeOf(core.respondentPositions).toEqualTypeOf<(bank: BankVersion, questions: readonly QuestionScore[]) => readonly ThemePosition[]>();
    expectTypeOf(core.candidatePositions).toEqualTypeOf<(bank: BankVersion, questions: readonly QuestionScore[]) => readonly CandidateThemePosition[]>();
    expectTypeOf(core.closestTo).toEqualTypeOf<(from: readonly Ratio[], points: readonly (readonly Ratio[])[]) => readonly number[]>();
    expectTypeOf(core.gapCauseOf).toEqualTypeOf<(respondent: ThemePosition, candidate: CandidateThemePosition, agreement: Score | null) => GapCause | null>();
    expectTypeOf(core.sideOf).toEqualTypeOf<(value: Ratio) => SideOf>();
    for (const fn of [core.respondentPositions, core.candidatePositions, core.closestTo, core.gapCauseOf, core.sideOf]) expect(typeof fn).toBe('function');
    expect([core.AGREEMENT_GAP, core.BETWEEN_MAX, core.RATHER_MAX]).toEqual([20, 20, 60]);
    expect(core.EXAMPLE_POSITION.expected.gapCause).toBe('opposed-answers');
  });

  it('résumé des résultats (017)', () => {
    expectTypeOf(core.subjectScores).toEqualTypeOf<(bank: BankVersion, priority: ReadonlySet<number>, questions: readonly QuestionScore[]) => readonly SubjectScore[]>();
    expectTypeOf(core.candidateSummary).toEqualTypeOf<(subjects: readonly SubjectScore[]) => CandidateSummary>();
    expectTypeOf(core.unrankedReason).toEqualTypeOf<(score: CandidateScore) => UnrankedReason | null>();
    expectTypeOf(core.positionGaps).toEqualTypeOf<(bank: BankVersion, priority: ReadonlySet<number>, a: CandidateScore, b: CandidateScore) => PositionGaps>();
    expectTypeOf(core.rankingTightness).toEqualTypeOf<(ranked: readonly CandidateScore[]) => RankingTightness>();
    for (const fn of [core.subjectScores, core.candidateSummary, core.unrankedReason, core.positionGaps, core.rankingTightness]) expect(typeof fn).toBe('function');
    expect([core.SUMMARY_LIST_SIZE, core.MAX_POSITION_GAPS, core.TIGHT_RANKING_POINTS]).toEqual([3, 5, 5]);
  });

  it('les banques fictives de test ne sont pas exportées', () => {
    expect('syntheticBank' in core).toBe(false);
    expect('bankPair' in core).toBe(false);
    expect('examplePositionBank' in core).toBe(false);
    expect('selectionOf' in core).toBe(false);
    expect('syntheticExemplarity' in core).toBe(false);
    expect('resultOf' in core).toBe(false);
  });
});
