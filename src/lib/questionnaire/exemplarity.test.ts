// @vitest-environment node
// 011 T064 : le bloc d'Exemplarité dans le brouillon, facultatif et compté à part ; rien ne change avant les règles 5.
import { describe, expect, it } from 'vitest';
import { decodeFragment, scoreCandidates, selectQuestions, selectionSize, type Answer } from '@/core';
import { syntheticDatasetRules45 } from '@/core/bank/fixtures';
import { questionnaireBankFrom, selectionsFor } from './bank-view';
import { PRIORITIES, testBank } from './fixtures';
import { carryOver, draftFromResultState, draftOnBlock } from './from-result';
import { blockStart, firstUnanswered, isCompleted, politicalCount, reduce } from './reducer';
import { resumeInfoFrom } from './resume-info';
import { parseDraft } from './storage';
import { resultHref, resultStateFromDraft, summarize } from './summary';
import type { Draft } from './types';

const NOW = '2027-01-15T10:00:00.000Z';
const bankOf = (rules: 4 | 5, version = 1, exemplarityQuestions = 7) => questionnaireBankFrom(syntheticDatasetRules45(rules, { perTheme: 7, version, exemplarityQuestions }));
const bank = bankOf(5);
const selection = selectionsFor(bank, PRIORITIES).short;
const N = selection.items.length;
const start = (b = bank) => reduce(null, { type: 'start', bank: b, priorities: PRIORITIES, mode: 'short', now: NOW }, { selection: selectionsFor(b, PRIORITIES).short })!;
const answered = (political: Answer, block: (i: number) => Answer = () => 'unanswered'): Draft => ({ ...start(), answers: Array.from({ length: N + 7 }, (_, i) => (i < N ? political : block(i - N))) });

describe('brouillon en règles 5', () => {
  it('couvre toute la sélection ; `exemplarity` absent sans bloc', () => {
    expect(start().answers).toHaveLength(selectionSize(selection));
    expect(start().exemplarity).toBe(7);
    expect(politicalCount(start())).toBe(N);
    for (const b of [bankOf(4), testBank()]) expect(start(b)).not.toHaveProperty('exemplarity');
  });

  it('dernière question politique et dernière du bloc ; la reprise n’impose jamais le bloc', () => {
    expect(isCompleted({ ...start(), position: N - 1 })).toBe(true);
    expect(isCompleted({ ...start(), position: N })).toBe(false);
    expect(isCompleted({ ...start(), position: N + 6 })).toBe(true);
    expect(firstUnanswered(answered(1))).toBe(N - 1);
    expect(blockStart(answered(1))).toBe(N);
    expect(blockStart(answered(1, (i) => (i < 3 ? 1 : 'unanswered')))).toBe(N + 3);
    expect(blockStart(answered(1, () => 'skipped'))).toBe(N);
  });

  it('accueil : terminé dès que les questions politiques le sont, bloc jamais compté', () => {
    expect(resumeInfoFrom(answered(1), { current: 1 })).toMatchObject({ done: N, total: N, status: 'complete' });
    const partial = answered(1, () => 2);
    const holes = { ...partial, answers: partial.answers.map((a, i) => (i === 0 ? ('unanswered' as const) : a)) };
    expect(resumeInfoFrom(holes, { current: 1 })).toMatchObject({ done: N - 1, total: N, status: 'resumable' });
  });

  it('écran de fin : totaux politiques, bloc à part', () => {
    expect(summarize(answered(1), bank, selection)).toMatchObject({ totalAnswered: N, totalSkipped: 0, exemplarity: { total: 7, given: 0 } });
    expect(summarize(answered('skipped', (i) => (i < 2 ? 1 : i < 3 ? 'skipped' : 'unanswered')), bank, selection)).toMatchObject({ totalAnswered: 0, totalSkipped: N, exemplarity: { total: 7, given: 3 } });
    const b4 = bankOf(4);
    expect(summarize({ ...start(b4) }, b4, selectionsFor(b4, PRIORITIES).short).exemplarity).toBeNull();
  });

  it('lien : bloc ignoré encodé en `unanswered`, même classement quel que soit le bloc', () => {
    const board = (d: Draft) => {
      const decoded = decodeFragment(resultHref(d, bank).split('#')[1]!, bank.bank);
      if (!decoded.ok) throw new Error(decoded.reason);
      expect(decoded.value.answers).toEqual(d.answers);
      return scoreCandidates({ bank: bank.bank, selection, state: decoded.value, versionCount: 1 });
    };
    expect(board(answered(1, () => 2))).toEqual(board(answered(1)));
  });

  it('stockage : clé facultative relue et bornée', () => {
    const d = answered(1);
    expect(parseDraft(JSON.parse(JSON.stringify(d)))).toEqual(d);
    for (const exemplarity of [0, -1, 1.5, d.answers.length, '7', null]) expect(parseDraft({ ...d, exemplarity })).toBeNull();
  });
});

describe('retour depuis les résultats', () => {
  const state = resultStateFromDraft(answered(1, (i) => (i < 2 ? 1 : 'unanswered')), bank);

  it('modifier : questions politiques d’abord ; répondre au bloc : sa première question libre', () => {
    expect(draftFromResultState(state, bank, NOW)).toMatchObject({ position: 0, exemplarity: 7 });
    expect(draftOnBlock(state, bank, NOW)).toMatchObject({ position: N + 2, answers: state.answers });
  });

  it('refaire avec les données actuelles : règles 4 → 5 (bloc vide), 5 → 5 (report par identifiant), 5 → 4 (bloc abandonné)', () => {
    const carry = (from: typeof bank, to: typeof bank, s = state) => {
      const r = carryOver(s, from.bank, to, NOW);
      if (r.kind !== 'draft') throw new Error(r.kind);
      expect(() => resultHref(r.draft, to)).not.toThrow();
      return r.draft;
    };
    const b4 = bankOf(4);
    const from4 = carry(b4, bankOf(5, 2), { ...state, answers: state.answers.slice(0, N) });
    expect(from4).toMatchObject({ exemplarity: 7, answers: [...state.answers.slice(0, N), ...Array(7).fill('unanswered')] });
    const from5 = carry(bank, bankOf(5, 2, 9));
    expect(from5.exemplarity).toBe(9);
    expect(from5.answers.slice(N)).toEqual([1, 1, ...Array(7).fill('unanswered')]);
    const to4 = carry(bank, bankOf(4, 2));
    expect(to4).not.toHaveProperty('exemplarity');
    expect(to4.answers).toEqual(state.answers.slice(0, N));
    expect(selectQuestions(b4.bank, 'short', PRIORITIES).items).toHaveLength(N);
  });
});
