// @vitest-environment node
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { bankFromDataset } from '../bank';
import { syntheticBank, syntheticDataset, syntheticDatasetRules45 } from '../bank/fixtures';
import type { MainDataset } from '../dataset';
import { StateError, type Mode } from '../types';
import { fillQuotas } from './fill';
import { selectQuestions } from './select';
import { selectionSize, type Selection } from './types';

const bank = syntheticBank();

/** Tant qu'au moins deux thèmes ont encore des questions, deux ancrages consécutifs diffèrent. */
function expectAlternation(selection: Selection): void {
  const anchors = selection.items.map((i) => i.anchorThemeIndex);
  for (let i = 0; i + 1 < anchors.length; i++) {
    if (anchors[i] === anchors[i + 1]) {
      // Seul ce thème reste à présenter.
      expect(new Set(anchors.slice(i + 1)).size).toBe(1);
    }
  }
}

function filtered(keep: (id: string) => boolean): MainDataset {
  const ds = syntheticDataset();
  const kept = ds.questions.map((q, i) => ({ q, i })).filter(({ q }) => keep(q.id));
  return {
    ...ds,
    questions: kept.map(({ q }) => q),
    positions: Object.fromEntries(Object.entries(ds.positions).map(([c, row]) => [c, kept.map(({ i }) => row[i]!)])),
  };
}

describe('selectQuestions (US2)', () => {
  it('scénario 1 : complet + 3 sujets → 100 questions distinctes, quotas attendus', () => {
    const s = selectQuestions(bank, 'full', ['t00', 't01', 't02']);
    expect(s.items).toHaveLength(100);
    expect(new Set(s.items.map((i) => i.question.id)).size).toBe(100);
    expect(s.quotas).toEqual([14, 14, 14, 5, 5, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4]);
    s.items.forEach((item, i) => expect(item.position).toBe(i));
  });

  it('scénario 2 : court + 5 sujets → 25 questions', () => {
    const s = selectQuestions(bank, 'short', ['t04', 't00', 't01', 't02', 't03']);
    expect(s.items).toHaveLength(25);
    expect(s.priorityIndices).toEqual([0, 1, 2, 3, 4]);
    expect(s.quotas.slice(0, 5)).toEqual([3, 3, 3, 3, 2]);
  });

  it('scénario 4 : deux appels identiques', () => {
    expect(selectQuestions(bank, 'full', ['t09', 't02', 't07'])).toEqual(selectQuestions(bank, 'full', ['t02', 't07', 't09']));
  });

  it('scénario 5 : D_q 0,9 / 0,9 / 0,4 et quota 2 → les deux à 0,9, égalité par identifiant', () => {
    const ds = syntheticDataset({ themes: 1, perTheme: 3, candidates: 0 });
    ds.questions = [
      { ...ds.questions[0]!, id: 'a-a', discriminant: 0.9 },
      { ...ds.questions[1]!, id: 'a-b', discriminant: 0.4 },
      { ...ds.questions[2]!, id: 'a-c', discriminant: 0.9 },
    ];
    const picked = fillQuotas(bankFromDataset(ds), [2], [], 2);
    expect(picked.map((p) => p.question.id)).toEqual(['a-a', 'a-c']);
  });

  it('scénario 6 : alternance des ancrages, trois premières questions = trois sujets en ordre canonique', () => {
    const s = selectQuestions(bank, 'full', ['t09', 't02', 't07']);
    expect(s.items.slice(0, 3).map((i) => i.anchorThemeIndex)).toEqual([2, 7, 9]);
    expectAlternation(s);
  });

  it('scénario 7 : un sujet à 6 questions, déficit comblé d’abord par les autres sujets', () => {
    const small = bankFromDataset(filtered((id) => !id.startsWith('t00-') || Number(id.slice(5)) < 6));
    const s = selectQuestions(small, 'full', ['t00', 't01', 't02']);
    expect(s.items).toHaveLength(100);
    const second = s.items.filter((i) => i.pass === 2);
    expect(second.length).toBeGreaterThan(0);
    // Les sujets sont épuisés avant de puiser dans le reste de la banque (FR-023).
    const chosen = new Set(s.items.map((i) => i.question.id));
    for (const q of small.questions) if (q.themeIndices.some((t) => t <= 2)) expect(chosen.has(q.id)).toBe(true);
    expect(second.some((i) => !i.question.themeIndices.some((t) => t <= 2))).toBe(true);
    expectAlternation(s);
  });

  it('scénario 8 : une question à deux thèmes crédite aussi le quota du second', () => {
    const s = selectQuestions(bank, 'full', ['t00', 't01', 't02']);
    const q = s.items.find((i) => i.question.id === 't02-q00')!;
    expect(q.anchorThemeIndex).toBe(2);
    expect(q.question.themeIndices).toEqual([2, 3]);
    const first = s.items.filter((i) => i.pass === 1);
    expect(first.filter((i) => i.question.themeIndices.includes(3))).toHaveLength(s.quotas[3]!);
    expect(first.filter((i) => i.anchorThemeIndex === 3).length).toBeLessThan(s.quotas[3]!);
  });

  it('banque de 96 questions : toutes retenues en mode complet', () => {
    const s = selectQuestions(syntheticBank({ perTheme: 6 }), 'full', ['t00', 't01', 't02']);
    expect(s.items).toHaveLength(96);
    expect(new Set(s.items.map((i) => i.question.id)).size).toBe(96);
  });

  it('banque à 24 thèmes acceptée en mode complet', () => {
    expect(selectQuestions(syntheticBank({ themes: 24 }), 'full', ['t00', 't10', 't23']).items).toHaveLength(100);
  });

  it.each([[['t00', 't01']], [['t00', 't01', 't02', 't03', 't04', 't05']]])('StateError pour %j', (ids) => {
    expect(() => selectQuestions(bank, 'full', ids)).toThrow(StateError);
  });

  it('StateError pour un mode inconnu', () => {
    expect(() => selectQuestions(bank, 'moyen' as never, ['t00', 't01', 't02'])).toThrow(StateError);
  });
});

describe('règles 5 = règles 4 + bloc d’Exemplarité (011 T041)', () => {
  const arb = fc.record({
    themes: fc.integer({ min: 3, max: 18 }),
    perTheme: fc.integer({ min: 1, max: 6 }),
    block: fc.integer({ min: 6, max: 12 }),
    mode: fc.constantFrom<Mode>('full', 'short'),
    seed: fc.array(fc.nat(), { minLength: 5, maxLength: 5 }),
    count: fc.integer({ min: 3, max: 5 }),
  });

  it('propriété : sélection politique identique, bloc complet en ordre canonique, taille totale, déterminisme', () => {
    fc.assert(
      fc.property(arb, ({ themes, perTheme, block, mode, seed, count }) => {
        const options = { themes, perTheme, candidates: 3 };
        const bank4 = bankFromDataset(syntheticDatasetRules45(4, options));
        const bank5 = bankFromDataset(syntheticDatasetRules45(5, { ...options, exemplarityQuestions: block }));
        const pool = bank4.themes.map((t) => t.id);
        const prio = seed.slice(0, Math.min(count, themes)).map((s) => pool.splice(s % pool.length, 1)[0]!);
        const s4 = selectQuestions(bank4, mode, prio);
        const s5 = selectQuestions(bank5, mode, prio);
        expect({ ...s5, exemplarity: [] }).toEqual(s4);
        expect(s4.exemplarity).toEqual([]);
        expect(s5.exemplarity).toBe(bank5.exemplarity.questions);
        expect(s5.exemplarity.map((q) => q.index)).toEqual(Array.from({ length: block }, (_, i) => i));
        expect(selectionSize(s5)).toBe(s5.items.length + block);
        expect(selectionSize(s4)).toBe(s4.items.length);
        expect(selectQuestions(bank5, mode, [...prio].reverse())).toEqual(s5);
      }),
      { numRuns: 200 },
    );
  });

  it('v7 réelle passée en règles 5 : mêmes questions politiques qu’en règles 4, dans le même ordre', async () => {
    const { readFileSync } = await import('node:fs');
    const v7 = JSON.parse(readFileSync('public/data/versions/7/main.json', 'utf8')) as MainDataset;
    const candidates = v7.candidates.map((c) => c.id);
    const { syntheticExemplarity } = await import('../bank/fixtures');
    const bank5 = bankFromDataset({ ...v7, selectionRules: 5, exemplarity: syntheticExemplarity(candidates) });
    const bank4 = bankFromDataset(v7);
    const T = bank4.themes.map((t) => t.id);
    for (const mode of ['full', 'short'] as const)
      for (let i = 0; i + 4 < T.length; i++) expect(selectQuestions(bank5, mode, T.slice(i, i + 3 + (i % 3))).items).toEqual(selectQuestions(bank4, mode, T.slice(i, i + 3 + (i % 3))).items);
  });
});

describe('règles 1 inchangées (007 T011)', () => {
  it('v1 et v2 réelles : mêmes listes qu’avant 007 (empreinte, 50 combinaisons × 2 modes)', async () => {
    const { createHash } = await import('node:crypto');
    const { readFileSync } = await import('node:fs');
    const snapshot = JSON.parse(readFileSync('src/core/selection/rules1.snapshot.json', 'utf8')) as Record<string, { mode: 'full' | 'short'; priorities: string[]; hash: string }[]>;
    for (const v of [1, 2]) {
      const real = bankFromDataset(JSON.parse(readFileSync(`public/data/versions/${v}/main.json`, 'utf8')) as MainDataset);
      expect(real.selectionRules).toBe(1);
      expect(snapshot[`v${v}`]).toHaveLength(100);
      for (const c of snapshot[`v${v}`]!) {
        const ids = selectQuestions(real, c.mode, c.priorities).items.map((x) => x.question.id).join(',');
        expect(createHash('sha256').update(ids).digest('hex').slice(0, 16)).toBe(c.hash);
      }
    }
  });
});
