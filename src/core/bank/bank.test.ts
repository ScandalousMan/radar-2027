// @vitest-environment node
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { minimalExemplarity, minimalMainDataset, minimalMainDatasetV2, minimalMainDatasetV3, minimalMainDatasetV5 } from '../dataset/fixture';
import type { MainDataset } from '../dataset';
import { StateError } from '../types';
import { BankError, bankFromDataset, normalizePriorities } from './bank';
import { bankPair, syntheticBank } from './fixtures';

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (e) {
    return (e as BankError | StateError).code;
  }
  return undefined;
}

describe('bankFromDataset', () => {
  it('construit la vue d’un jeu minimal', () => {
    const bank = bankFromDataset(minimalMainDataset());
    expect(bank.version).toBe(1);
    expect(bank.themes.map((t) => [t.id, t.index])).toEqual([
      ['economie', 0],
      ['sante', 1],
    ]);
    expect(bank.themeIndexById.get('sante')).toBe(1);
    expect(bank.questionById.get('sante-b')?.themeIndices).toEqual([1, 0]);
    expect(bank.questionById.get('sante-b')?.index).toBe(1);
    expect(bank.positions.get('dupont')).toEqual([[-1, 'p'], null]);
    expect(bank.candidates.map((c) => c.id)).toEqual(['dupont', 'martin']);
  });

  it('expose la polarité des questions et les pôles des thèmes (015)', () => {
    const ds = minimalMainDataset();
    ds.themes[1]!.axis = { negative: 'pôle un', positive: 'pôle deux' };
    const bank = bankFromDataset(ds);
    expect(bank.questions.map((q) => [q.id, q.polarity])).toEqual([
      ['economie-a', '+'],
      ['sante-b', '-'],
    ]);
    expect(bank.themes.map((t) => t.axis)).toEqual([
      { negative: 'moins', positive: 'plus' },
      { negative: 'pôle un', positive: 'pôle deux' },
    ]);
  });

  it('expose les règles et l’enjeu (007)', () => {
    const v1 = bankFromDataset(minimalMainDataset());
    expect(v1.selectionRules).toBe(1);
    expect(v1.questions.every((q) => q.subject === null)).toBe(true);
    const v2 = bankFromDataset(minimalMainDatasetV2());
    expect(v2.selectionRules).toBe(2);
    expect(v2.questions.map((q) => q.subject)).toEqual(['impot-revenu', 'impot-revenu', 'hopital-moyens']);
  });

  it('refuse des règles inconnues et un enjeu manquant en règles 2', () => {
    const unknown = minimalMainDatasetV2();
    (unknown as { selectionRules: number }).selectionRules = 6;
    expect(codeOf(() => bankFromDataset(unknown))).toBe('unknown-selection-rules');
    const missing = minimalMainDatasetV2();
    delete missing.questions[2]!.subject;
    expect(codeOf(() => bankFromDataset(missing))).toBe('missing-subject');
  });

  const mutate = (f: (ds: MainDataset) => void) => {
    const ds = minimalMainDataset();
    f(ds);
    return () => bankFromDataset(ds);
  };

  it('refuse un jeu à 25 thèmes', () => {
    expect(
      codeOf(
        mutate((ds) => {
          ds.themes = Array.from({ length: 25 }, (_, i) => ({ ...ds.themes[0]!, id: `t${i}`, order: i }));
        }),
      ),
    ).toBe('too-many-themes');
  });

  it('refuse un thème dupliqué, une référence inconnue, des positions désalignées', () => {
    expect(codeOf(mutate((ds) => ds.themes.push({ ...ds.themes[0]!, order: 2 })))).toBe('duplicate-theme');
    expect(codeOf(mutate((ds) => (ds.questions[0]!.themes = ['inconnu'])))).toBe('bad-theme-ref');
    expect(codeOf(mutate((ds) => (ds.questions[0]!.themes = ['economie', 'economie'])))).toBe('bad-theme-ref');
    expect(codeOf(mutate((ds) => (ds.positions['dupont'] = [null])))).toBe('misaligned-positions');
  });
});

describe('bankFromDataset, couverture (009 R3)', () => {
  it('dérive la couverture pour les règles 1 et 2, sans minimum', () => {
    expect(bankFromDataset(minimalMainDataset()).questions.map((q) => q.coverage)).toEqual([1, 0]);
    const v2 = bankFromDataset(minimalMainDatasetV2());
    expect(v2.questions.map((q) => q.coverage)).toEqual([1, 0, 1]);
    expect(v2.minQuestionCoverage).toBeNull();
  });

  it('accepte les règles 3 et expose le minimum', () => {
    const v3 = bankFromDataset(minimalMainDatasetV3());
    expect(v3.selectionRules).toBe(3);
    expect(v3.minQuestionCoverage).toBe(1);
    expect(v3.questions.map((q) => [q.subject, q.coverage])).toEqual([
      ['impot-revenu', 1],
      ['impot-revenu', 0],
      ['hopital-moyens', 1],
    ]);
  });

  it('lève coverage-mismatch si la couverture publiée diffère', () => {
    const ds = minimalMainDatasetV3();
    ds.questions[2]!.coverage = 2;
    expect(codeOf(() => bankFromDataset(ds))).toBe('coverage-mismatch');
    const absent = minimalMainDatasetV3();
    delete absent.questions[0]!.coverage;
    expect(codeOf(() => bankFromDataset(absent))).toBe('coverage-mismatch');
  });

  it('exige l’enjeu en règles 3', () => {
    const ds = minimalMainDatasetV3();
    delete ds.questions[0]!.subject;
    expect(codeOf(() => bankFromDataset(ds))).toBe('missing-subject');
  });

  it('propriété : couverture = cases non null de la colonne, neutre 0 compris, quelles que soient les règles', () => {
    const cell = fc.oneof(fc.constant(null), fc.tuple(fc.constantFrom(-2, -1, 0, 1, 2), fc.constantFrom('p', 'l', 'd')));
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 6 }), fc.integer({ min: 0, max: 5 }), fc.constantFrom(1, 2, 3, 4), fc.array(cell, { minLength: 36, maxLength: 36 }), (nq, nc, rules, cells) => {
        const base = minimalMainDataset();
        const questions = Array.from({ length: nq }, (_, i) => ({ id: `q${i}`, text: 'É.', themes: ['economie'], polarity: '+' as const, discriminant: 0, subject: rules === 1 ? undefined : `s${i}` }));
        const candidates = Array.from({ length: nc }, (_, k) => ({ id: `c${k}`, name: 'N', party: 'P', status: 'declared' as const, coverage: 0 }));
        const positions = Object.fromEntries(candidates.map((c, k) => [c.id, questions.map((_, i) => cells[k * 6 + i] as MainDataset['positions'][string][number])]));
        const expected = questions.map((_, i) => candidates.filter((c) => positions[c.id]![i] !== null).length);
        const ds: MainDataset = {
          ...base,
          ...(rules === 1 ? {} : { selectionRules: rules as 2 | 3 | 4 }),
          ...(rules >= 3 ? { minQuestionCoverage: 1 } : {}),
          questions: questions.map((q, i) => ({ ...q, ...(rules >= 3 ? { coverage: expected[i]! } : {}) })),
          candidates,
          positions,
        };
        expect(bankFromDataset(ds).questions.map((q) => q.coverage)).toEqual(expected);
      }),
      { numRuns: 200 },
    );
  });
});

describe('bankFromDataset, Exemplarité (011, règles 5)', () => {
  it('expose questions indexées, éléments, dates et sources ; le reste de la vue est celui des règles 4', () => {
    const ds = minimalMainDatasetV5();
    const bank = bankFromDataset(ds);
    expect(bank.selectionRules).toBe(5);
    expect(bank.exemplarity.questions.map((q) => [q.id, q.index, q.polarity])).toEqual([1, 2, 3, 4, 5, 6].map((n, i) => [`exemplarite-q${n}`, i, i % 2 === 0 ? '+' : '-']));
    expect(bank.exemplarity.elements.get('candidat-a')!.map((e) => e.id)).toEqual(['candidat-a-exe-001']);
    expect(bank.exemplarity.elements.get('candidat-b')).toEqual([]);
    expect(bank.exemplarity.checkedAt.get('candidat-b')).toBe('2027-01-12');
    expect(bank.exemplarity.sources.has('communique-fictif')).toBe(true);
    const rules4: MainDataset = { ...ds, selectionRules: 4 };
    delete rules4.exemplarity;
    const before = bankFromDataset(rules4);
    expect({ ...bank, selectionRules: 4, exemplarity: null }).toEqual({ ...before, exemplarity: null });
    // Le bloc ne touche ni les thèmes ni les questions politiques.
    expect(bank.themes.some((t) => t.id === 'exemplarite')).toBe(false);
    expect(bank.questions.some((q) => q.id.startsWith('exemplarite'))).toBe(false);
  });

  it('bloc vide avant les règles 5', () => {
    for (const ds of [minimalMainDataset(), minimalMainDatasetV2(), minimalMainDatasetV3()]) expect(bankFromDataset(ds).exemplarity.questions).toEqual([]);
  });

  it('exemplarity-mismatch : bloc sans règles 5, règles 5 sans bloc, candidat oublié', () => {
    expect(codeOf(() => bankFromDataset({ ...minimalMainDatasetV3(), exemplarity: minimalExemplarity() }))).toBe('exemplarity-mismatch');
    const absent = minimalMainDatasetV5();
    delete absent.exemplarity;
    expect(codeOf(() => bankFromDataset(absent))).toBe('exemplarity-mismatch');
    const forgotten = minimalMainDatasetV5();
    delete forgotten.exemplarity!.elements['candidat-b'];
    expect(codeOf(() => bankFromDataset(forgotten))).toBe('exemplarity-mismatch');
  });

  it('exemplarity-unknown-candidate et exemplarity-bad-criterion', () => {
    const unknown = minimalMainDatasetV5();
    unknown.exemplarity!.elements['candidat-c'] = [];
    expect(codeOf(() => bankFromDataset(unknown))).toBe('exemplarity-unknown-candidate');
    for (const criterion of [{ categories: [], domains: 'all' as const }, { categories: ['procedure_en_cours' as const], domains: [] }, { categories: ['rumeur' as never], domains: 'all' as const }]) {
      const bad = minimalMainDatasetV5();
      bad.exemplarity!.questions[0]!.criterion = criterion;
      expect(codeOf(() => bankFromDataset(bad))).toBe('exemplarity-bad-criterion');
    }
  });
});

describe('normalizePriorities', () => {
  const bank = syntheticBank();

  it('trie en ordre canonique', () => {
    expect(normalizePriorities(bank, ['t09', 't02', 't07'])).toEqual(['t02', 't07', 't09']);
  });

  it.each([[['t00', 't01']], [['t00', 't01', 't02', 't03', 't04', 't05']], [['t00', 't01', 'inconnu']], [['t00', 't01', 't01']]])('refuse %j', (ids) => {
    expect(codeOf(() => normalizePriorities(bank, ids))).toBe('bad-priorities');
  });
});

describe('banques fictives', () => {
  it('syntheticBank : 16 × 20, D_q décroissant, second thème une fois sur cinq', () => {
    const bank = syntheticBank();
    expect(bank.questions).toHaveLength(320);
    expect(bank.candidates).toHaveLength(22);
    const q = bank.questionById.get('t15-q05')!;
    expect(q.themeIndices).toEqual([15, 0]);
    expect(q.discriminant).toBeCloseTo(1.75);
    expect(bank.questions.map((x) => x.id)).toEqual([...bank.questions.map((x) => x.id)].sort());
  });

  it('bankPair : la version 2 diffère comme annoncé', () => {
    const { v1, v2 } = bankPair();
    expect(v2.version).toBe(2);
    expect(v1.questionById.has('t03-q07')).toBe(true);
    expect(v2.questionById.has('t03-q07')).toBe(false);
    expect(v2.questionById.has('t03-q20')).toBe(true);
    expect(v2.questions.map((x) => x.id)).toEqual([...v2.questions.map((x) => x.id)].sort());
    expect(v2.candidates.some((c) => c.id === 'c21')).toBe(false);
    const i1 = v1.questionById.get('t04-q02')!.index;
    const i2 = v2.questionById.get('t04-q02')!.index;
    expect(v1.positions.get('c05')![i1]).toEqual([-1, 'd']);
    expect(v2.positions.get('c05')![i2]).toEqual([2, 'p']);
    // Les autres cases sont inchangées.
    const j1 = v1.questionById.get('t10-q10')!.index;
    const j2 = v2.questionById.get('t10-q10')!.index;
    expect(v2.positions.get('c03')![j2]).toEqual(v1.positions.get('c03')![j1]);
  });
});
