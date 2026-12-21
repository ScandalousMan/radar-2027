// @vitest-environment node
// 011 T044 : force dérivée, exigence selon la polarité, correspondance par critère, rapport sans agrégat.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, type BankExemplarityQuestion, type BankVersion } from '../bank';
import { fictitiousElement, syntheticBank, syntheticDatasetRules45, syntheticExemplarity } from '../bank/fixtures';
import { EX_CATEGORIES, EX_DOMAINS, type PublishedExElement } from '../dataset';
import { scoreCandidates } from '../score';
import { selectQuestions, selectionSize } from '../selection';
import { StateError, type Answer, type Mode } from '../types';
import { EXEMPLARITY_EXAMPLES } from './examples';
import { exemplarityReport, matchesCriterion, requirementOf, strengthOf } from './exemplarity';

const ANSWERS: readonly Answer[] = [-2, -1, 0, 1, 2, 'skipped', 'unanswered'];
const PRIORITIES = ['t00', 't05', 't10'];
const bank = bankFromDataset(syntheticDatasetRules45(5));
const question = (polarity: '+' | '-', criterion: BankExemplarityQuestion['criterion'] = { categories: ['condamnation_definitive'], domains: 'all' }): BankExemplarityQuestion => ({ id: 'q', text: 'É.', principle: 'p', polarity, index: 0, criterion });

const answersWith = (b: BankVersion, block: (i: number) => Answer, political: (i: number) => Answer = () => 1, mode: Mode = 'full') => {
  const selection = selectQuestions(b, mode, PRIORITIES);
  return { selection, answers: [...selection.items.map((_, i) => political(i)), ...selection.exemplarity.map((_, i) => block(i))] };
};

describe('strengthOf (FR-010)', () => {
  it('condamnation définitive : forte ; procédure et soutien : faible', () => {
    expect(EX_CATEGORIES.map((category) => strengthOf({ category }))).toEqual(['forte', 'faible', 'faible']);
  });
});

describe('requirementOf (R12)', () => {
  it('question + : seul l’accord exprime l’exigence', () => {
    expect(ANSWERS.map((a) => requirementOf(question('+'), a)?.intensity ?? null)).toEqual([null, null, null, 1, 2, null, null]);
  });
  it('question − : seul le désaccord exprime l’exigence', () => {
    expect(ANSWERS.map((a) => requirementOf(question('-'), a)?.intensity ?? null)).toEqual([2, 1, null, null, null, null, null]);
  });
  it('inverser polarité et réponse donne la même exigence', () => {
    for (const a of [-2, -1, 0, 1, 2] as const) expect(requirementOf(question('+'), a)?.intensity).toBe(requirementOf(question('-'), (a === 0 ? 0 : -a) as Answer)?.intensity);
  });
});

describe('matchesCriterion', () => {
  it('catégorie ET domaine ; `all` accepte tous les domaines', () => {
    for (const category of EX_CATEGORIES)
      for (const domain of EX_DOMAINS) {
        expect(matchesCriterion({ category, domain }, { categories: ['procedure_en_cours'], domains: 'all' })).toBe(category === 'procedure_en_cours');
        expect(matchesCriterion({ category, domain }, { categories: ['procedure_en_cours', 'soutien_condamne'], domains: ['fiscal'] })).toBe(category !== 'condamnation_definitive' && domain === 'fiscal');
      }
  });
});

describe('exemples de la Méthodologie', () => {
  it.each(EXEMPLARITY_EXAMPLES.map((e) => [e.id, e] as const))('%s', (_, ex) => {
    const q: BankExemplarityQuestion = { id: ex.id, index: 0, ...ex.question };
    const requirement = requirementOf(q, ex.answer);
    expect(requirement?.intensity ?? null).toBe(ex.intensity);
    for (const c of ex.candidates) expect(requirement ? c.elements.filter((e) => matchesCriterion(e, q.criterion)).map((e) => e.id) : []).toEqual(c.matched);
  });
  it('noms fictifs seulement', () => {
    for (const e of EXEMPLARITY_EXAMPLES) for (const c of e.candidates) expect(c.name).toMatch(/^Candidat [A-Z]$/);
  });
});

describe('exemplarityReport', () => {
  it('correspondances exactes par exigence, liste vide pour un candidat sans fait', () => {
    // Accord total avec tout : seules les questions paires (polarité +) expriment une exigence.
    const { selection, answers } = answersWith(bank, () => 2);
    const report = exemplarityReport(bank, selection, answers);
    expect(report.requirements.map((r) => [r.question.id, r.intensity])).toEqual([['ex-q00', 2], ['ex-q02', 2], ['ex-q04', 2], ['ex-q06', 2]]);
    const of = (id: string) => report.candidates.find((c) => c.candidateId === id)!;
    expect(of('c00').matches.map((m) => m.elementIds)).toEqual([['c00-exe-001'], ['c00-exe-002'], ['c00-exe-001'], ['c00-exe-002']]);
    expect(of('c00').elements.map((e) => e.strength)).toEqual(['forte', 'faible']);
    expect(of('c02')).toEqual({ candidateId: 'c02', checkedAt: '2027-01-12', elements: [], matches: report.requirements.map((requirement) => ({ requirement, elementIds: [] })) });
    expect(report.blockUnanswered).toBe(false);
  });

  it('bloc ignoré ou seulement passé : faits présents, aucune exigence', () => {
    for (const a of ['unanswered', 'skipped'] as const) {
      const { selection, answers } = answersWith(bank, () => a);
      const report = exemplarityReport(bank, selection, answers);
      expect(report.blockUnanswered).toBe(true);
      expect(report.requirements).toEqual([]);
      expect(report.candidates.find((c) => c.candidateId === 'c01')!.elements).toHaveLength(1);
    }
    const neutral = answersWith(bank, () => 0);
    expect(exemplarityReport(bank, neutral.selection, neutral.answers)).toMatchObject({ blockUnanswered: false, requirements: [] });
  });

  it('ordre alphabétique français, jamais celui du classement ; indépendant des réponses politiques', () => {
    const ds = syntheticDatasetRules45(5, { candidates: 4 });
    ds.candidates = ds.candidates.map((c, i) => ({ ...c, name: ['Zoé fictive', 'Émile fictif', 'Eva fictive', 'Fanny fictive'][i]! }));
    const b = bankFromDataset(ds);
    const ranks = new Set<string>();
    for (const value of [-2, -1, 1, 2] as const) {
      const { selection, answers } = answersWith(b, () => 1, () => value);
      expect(exemplarityReport(b, selection, answers).candidates.map((c) => c.candidateId)).toEqual(['c01', 'c02', 'c03', 'c00']);
      ranks.add(scoreCandidates({ bank: b, selection, state: { bankVersion: 1, mode: 'full', priorities: PRIORITIES, answers }, versionCount: 1 }).ranked.map((r) => r.candidate.id).join());
    }
    expect(ranks.size).toBeGreaterThan(1);
  });

  it('propriété : correspondances = éléments du candidat qui satisfont le critère', () => {
    const element = fc.tuple(fc.constantFrom(...EX_CATEGORIES), fc.constantFrom(...EX_DOMAINS));
    fc.assert(
      fc.property(fc.array(element, { maxLength: 8 }), fc.array(fc.constantFrom(...ANSWERS), { minLength: 7, maxLength: 7 }), fc.constantFrom<Mode>('full', 'short'), (specs, block, mode) => {
        const ds = syntheticDatasetRules45(5, { candidates: 2 });
        const elements: PublishedExElement[] = specs.map(([c, d], i) => fictitiousElement(`c00-exe-${i}`, c, d));
        ds.exemplarity = syntheticExemplarity(['c00', 'c01'], { c00: elements });
        const b = bankFromDataset(ds);
        const { selection, answers } = answersWith(b, (i) => block[i]!, () => 'skipped', mode);
        const [a] = exemplarityReport(b, selection, answers).candidates;
        for (const m of a!.matches) expect(m.elementIds).toEqual(elements.filter((e) => matchesCriterion(e, m.requirement.question.criterion)).map((e) => e.id));
      }),
      { numRuns: 100 },
    );
  });

  it('forme : aucun nombre hors de l’intensité et du rang de la question dans le bloc', () => {
    const { selection, answers } = answersWith(bank, () => 2);
    const numbers = new Set<string>();
    const visit = (value: unknown, key: string) => {
      if (typeof value === 'number' || typeof value === 'bigint') numbers.add(key);
      else if (Array.isArray(value)) value.forEach((v) => visit(v, key));
      else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) visit(v, k);
    };
    const report = exemplarityReport(bank, selection, answers);
    visit(report, '');
    expect([...numbers].sort()).toEqual(['index', 'intensity']);
    expect(Object.keys(report).sort()).toEqual(['blockUnanswered', 'candidates', 'requirements']);
    expect(Object.keys(report.candidates[0]!).sort()).toEqual(['candidateId', 'checkedAt', 'elements', 'matches']);
  });

  it('avant les règles 5 : rapport vide, jamais « aucun fait relevé »', () => {
    const b = syntheticBank();
    const { selection, answers } = answersWith(b, () => 1);
    expect(exemplarityReport(b, selection, answers)).toEqual({ candidates: [], requirements: [], blockUnanswered: true });
  });

  it('nombre de réponses incohérent : StateError', () => {
    const { selection, answers } = answersWith(bank, () => 1);
    expect(answers).toHaveLength(selectionSize(selection));
    expect(() => exemplarityReport(bank, selection, answers.slice(1))).toThrow(StateError);
  });

  it('moins de 1 ms pour 25 candidats × 20 éléments × 12 questions (médiane)', () => {
    const ds = syntheticDatasetRules45(5, { candidates: 25 });
    const ids = ds.candidates.map((c) => c.id);
    ds.exemplarity = syntheticExemplarity(ids, Object.fromEntries(ids.map((id) => [id, Array.from({ length: 20 }, (_, i) => fictitiousElement(`${id}-exe-${i}`, EX_CATEGORIES[i % 3]!, EX_DOMAINS[i % 6]!))])), 12);
    const b = bankFromDataset(ds);
    const { selection, answers } = answersWith(b, (i) => (i % 2 === 0 ? 2 : -2));
    const times = Array.from({ length: 101 }, () => {
      const started = performance.now();
      exemplarityReport(b, selection, answers);
      return performance.now() - started;
    }).sort((x, y) => x - y);
    expect(times[50]).toBeLessThan(1);
  });
});
