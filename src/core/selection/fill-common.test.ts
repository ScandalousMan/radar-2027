// @vitest-environment node
// Règles de sélection 4 (013) : liste commune du mode court, propriétés et audit de la v7 publiée.
import { existsSync, readFileSync } from 'node:fs';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, NO_EXEMPLARITY, type BankQuestion, type BankVersion } from '../bank';
import type { MainDataset } from '../dataset';
import { SHORT_PER_THEME, type Mode } from '../types';
import { fillCommon } from './fill-common';
import { selectQuestions } from './select';

/** Banque en règles 4 : `T` thèmes, questions `[thème principal, thème secondaire, enjeu, couverture]`. */
function bankOf(T: number, specs: readonly (readonly [number, number, number, number])[]): BankVersion {
  const themes = Array.from({ length: T }, (_, index) => ({ id: `t${String(index).padStart(2, '0')}`, label: `T${index}`, index, axis: { negative: 'moins', positive: 'plus' } }));
  const questions = specs.map(([a, b, subject, coverage], index): BankQuestion => {
    const id = `q${String(index).padStart(3, '0')}`;
    return { id, text: id, themeIndices: a === b ? [a] : [a, b], polarity: '+', discriminant: 1, subject: `s${subject}`, coverage, index };
  });
  return {
    version: 7,
    publishedAt: '2026-12-21',
    selectionRules: 4,
    minQuestionCoverage: 1,
    themes,
    themeIndexById: new Map(themes.map((t) => [t.id, t.index])),
    questions,
    questionById: new Map(questions.map((q) => [q.id, q])),
    candidates: [],
    positions: new Map(),
    exemplarity: NO_EXEMPLARITY,
  };
}

const bankArb = fc.integer({ min: 3, max: 20 }).chain((T) => {
  const theme = fc.integer({ min: 0, max: T - 1 });
  return fc.array(fc.tuple(theme, theme, fc.integer({ min: 0, max: 60 }), fc.integer({ min: 0, max: 18 })), { maxLength: 120 }).map((specs) => bankOf(T, specs));
});
const idsOf = (bank: BankVersion, mode: Mode, prio: readonly number[]) => selectQuestions(bank, mode, prio.map((i) => bank.themes[i]!.id)).items.map((i) => i.question.id);

describe('fillCommon', () => {
  it('au plus 2 par thème principal, un enjeu une seule fois, aucune question libre mieux couverte laissée de côté', () => {
    fc.assert(
      fc.property(bankArb, (bank) => {
        const picked = fillCommon(bank, SHORT_PER_THEME);
        expect(new Set(picked.map((p) => p.question.subject)).size).toBe(picked.length);
        const used = new Set<string | null>();
        for (const theme of bank.themes) {
          const own = picked.filter((p) => p.anchorThemeIndex === theme.index);
          expect(own.length).toBeLessThanOrEqual(SHORT_PER_THEME);
          for (const p of own) {
            expect(p.question.themeIndices[0]).toBe(theme.index);
            const free = bank.questions.filter((q) => q.themeIndices[0] === theme.index && !used.has(q.subject));
            expect(p.question.coverage).toBe(Math.max(...free.map((q) => q.coverage)));
            used.add(p.question.subject);
          }
          if (own.length < SHORT_PER_THEME) expect(bank.questions.some((q) => q.themeIndices[0] === theme.index && !used.has(q.subject))).toBe(false);
        }
      }),
      { numRuns: 200 },
    );
  });
});

const FILE = 'public/data/versions/7/main.json';

describe.skipIf(!existsSync(FILE))('version 7 publiée', () => {
  const bank = existsSync(FILE) ? bankFromDataset(JSON.parse(readFileSync(FILE, 'utf8')) as MainDataset) : null;

  it('816 combinaisons de 3 thèmes : mêmes questions pour tous, 2 par thème, enjeux distincts', () => {
    const b = bank!;
    const T = b.themes.length;
    const reference: Record<Mode, string> = { short: [...idsOf(b, 'short', [0, 1, 2])].sort().join(), full: [...idsOf(b, 'full', [0, 1, 2])].sort().join() };
    for (let i = 0; i < T; i++)
      for (let j = i + 1; j < T; j++)
        for (let k = j + 1; k < T; k++) for (const mode of ['short', 'full'] as const) if ([...idsOf(b, mode, [i, j, k])].sort().join() !== reference[mode]) throw new Error(`${mode} ${i} ${j} ${k}`);
    const s = selectQuestions(b, 'short', b.themes.slice(0, 3).map((t) => t.id));
    expect(s.items).toHaveLength(SHORT_PER_THEME * T);
    expect(s.quotas.reduce((a, q) => a + q, 0)).toBe(s.items.length);
    for (const t of b.themes) expect(s.items.filter((x) => x.anchorThemeIndex === t.index)).toHaveLength(SHORT_PER_THEME);
  });
});
