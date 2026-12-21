// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { checkCoreBank, computeCoreReport, coreTarget, coverageWithoutCache, proposeCoreBank, type CoreParams } from './core-bank';
import { minimalContext, questionsOf, researchContext } from './rules/testing';
import type { Research } from './schema';

const SMALL: CoreParams = { size: 9, tolerance: 1, minPerTheme: 2 };

const entriesOf = (ids: string[]) => ids.map((question) => ({ question, addedAt: '2026-12-05' }));

describe('coreTarget', () => {
  it('80 % des déclarés, arrondi au-dessus', () => {
    expect(coreTarget(17)).toBe(14);
    expect(coreTarget(18)).toBe(15);
    expect(coreTarget(2)).toBe(2);
    expect(coreTarget(10)).toBe(8);
  });
});

describe('proposeCoreBank', () => {
  it('déterministe, minimum par thème, une question par enjeu, taille', () => {
    const { corpus } = minimalContext({ cache: false });
    const a = proposeCoreBank(corpus, SMALL);
    expect(proposeCoreBank(corpus, SMALL)).toEqual(a);
    expect(a.questions).toHaveLength(9);
    const subjects = a.questions.map((q) => q.subject);
    expect(new Set(subjects).size).toBe(subjects.length);
    for (const t of ['economie', 'sante', 'environnement']) expect(a.questions.filter((q) => q.theme === t).length).toBeGreaterThanOrEqual(2);
  });

  it('couverture décroissante dans un thème', () => {
    const { corpus } = minimalContext({ cache: false });
    const cov = coverageWithoutCache(corpus);
    const p = proposeCoreBank(corpus, { size: 3, tolerance: 0, minPerTheme: 1 });
    for (const q of p.questions) {
      const best = Math.max(...questionsOf({ corpus } as never, q.theme).filter((x) => x.status === 'active').map((x) => cov.get(x.id)!.size));
      expect(q.coverage).toBe(best);
    }
  });

  it('enjeu partagé : une seule question retenue', () => {
    const { corpus } = minimalContext({ cache: false });
    const qs = corpus.questions.get('sante')!;
    for (const q of qs) q.subject = 'enjeu-unique';
    const p = proposeCoreBank(corpus, SMALL);
    expect(p.questions.filter((q) => q.theme === 'sante')).toHaveLength(1);
  });
});

describe('checkCoreBank', () => {
  const valid = () => {
    const { corpus } = minimalContext({ cache: false });
    return { corpus, entries: entriesOf(proposeCoreBank(corpus, SMALL).questions.map((q) => q.id)) };
  };

  it('proposition valide : aucun défaut', () => {
    const { corpus, entries } = valid();
    expect(checkCoreBank(corpus, entries, SMALL)).toEqual([]);
  });

  it('question inconnue, brouillon, doublon, enjeu partagé, sortie sans motif', () => {
    const { corpus, entries } = valid();
    const draft = corpus.questions.get('sante')!.find((q) => !entries.some((e) => e.question === q.id))!;
    draft.status = 'draft';
    const all = [...corpus.questions.values()].flat();
    const first = all.find((q) => q.id === entries[0]!.question)!;
    const twin = all.find((q) => q.id === entries[1]!.question)!;
    twin.subject = first.subject;
    const bad = [...entries, { question: 'inconnue', addedAt: '2026-12-05' }, { question: draft.id, addedAt: '2026-12-05' }, { question: entries[2]!.question, addedAt: '2026-12-05' }, { question: 'x', addedAt: '2026-12-05', removedAt: '2026-12-06' }];
    const msgs = checkCoreBank(corpus, bad, { ...SMALL, tolerance: 10 }).map((i) => i.message);
    expect(msgs).toEqual(
      expect.arrayContaining([
        'inconnue : question inconnue du corpus',
        `${draft.id} : question au statut draft (active attendue)`,
        `${entries[2]!.question} : inscrite deux fois`,
        `${twin.id} : même enjeu (${first.subject}) que ${first.id}`,
        'x : date de sortie et motif doivent être donnés ensemble',
      ]),
    );
  });

  it('thème sous le minimum et taille hors bornes', () => {
    const { corpus, entries } = valid();
    const noSante = entries.filter((e) => !e.question.startsWith('sante'));
    const issues = checkCoreBank(corpus, noSante, SMALL);
    expect(issues.find((i) => i.kind === 'theme')).toMatchObject({ id: 'sante' });
    expect(issues.find((i) => i.kind === 'bank')?.message).toMatch(/attendu 8 à 10/);
  });

  it('une entrée sortie (avec motif) ne compte plus', () => {
    const { corpus, entries } = valid();
    const withdrawn = [...entries.slice(1), { ...entries[0]!, removedAt: '2026-12-06', reason: 'test' }];
    expect(checkCoreBank(corpus, withdrawn, { ...SMALL, minPerTheme: 1 }).some((i) => i.kind === 'bank')).toBe(false);
  });
});

describe('computeCoreReport', () => {
  it('chaque paire dans exactement un état, totaux cohérents', () => {
    const ctx = researchContext({ cache: false });
    ctx.corpus.coreBank = entriesOf(proposeCoreBank(ctx.corpus, SMALL).questions.map((q) => q.id));
    const r = computeCoreReport(ctx.corpus, ctx.research);
    expect(r.declared).toBe(2);
    expect(r.pairs).toHaveLength(r.size * r.declared);
    for (const c of r.candidates) expect(c.known + c.review + c.exhausted + c.open).toBe(r.size);
    for (const q of r.questions) expect(q.coverage + q.review + q.exhausted + q.open).toBe(r.declared);
    expect(Object.values(r.distribution).reduce((a, b) => a + b, 0)).toBe(r.size);
    const openPairs = r.pairs.filter((p) => p.state === 'open').length;
    expect(r.missions.reduce((n, m) => n + m.questions.length, 0)).toBe(openPairs);
  });

  it('épuisée via journal, en relecture prime sur épuisée', () => {
    const ctx = minimalContext({ cache: false });
    const [q1, q2] = ['sante-q01', 'sante-q02'];
    ctx.corpus.coreBank = entriesOf([q1, q2]);
    for (const ps of ctx.corpus.positions.values()) for (let i = ps.length - 1; i >= 0; i--) if ([q1, q2].includes(ps[i]!.question)) ps.splice(i, 1);
    const base = ctx.corpus.positions.get('dupont')!;
    const draft = { ...structuredClone(minimalContext({ cache: false }).corpus.positions.get('dupont')![0]!), question: q2, status: 'draft' as const };
    base.push(draft);
    const research = {
      journals: new Map([
        [
          'j',
          {
            gaps: [
              { kind: 'NOT_FOUND', personality: 'dupont', question: q1 },
              { kind: 'NO_PERSONAL_POSITION', personality: 'dupont', question: q2 },
            ],
          },
        ],
      ]),
    } as unknown as Research;
    const r = computeCoreReport(ctx.corpus, research);
    const state = (c: string, q: string) => r.pairs.find((p) => p.candidate === c && p.question === q)!.state;
    expect(state('dupont', q1)).toBe('exhausted');
    expect(state('dupont', q2)).toBe('review');
    expect(state('martin', q1)).toBe('open');
    expect(r.pairs.find((p) => p.candidate === 'dupont' && p.question === q1)!.journal).toBe('j');
  });

  it('missions : candidat le moins couvert d’abord, questions les plus proches de l’objectif d’abord', () => {
    const ctx = minimalContext({ cache: false });
    ctx.corpus.coreBank = entriesOf(proposeCoreBank(ctx.corpus, SMALL).questions.map((q) => q.id));
    const r = computeCoreReport(ctx.corpus, undefined);
    const rank = new Map(r.candidates.map((c, i) => [c.id, i]));
    for (let i = 1; i < r.missions.length; i++) expect(rank.get(r.missions[i]!.candidate)!).toBeGreaterThanOrEqual(rank.get(r.missions[i - 1]!.candidate)!);
    const cov = new Map(r.questions.map((q) => [q.id, q.coverage]));
    for (const m of r.missions) for (let i = 1; i < m.questions.length; i++) expect(cov.get(m.questions[i]!)!).toBeLessThanOrEqual(cov.get(m.questions[i - 1]!)!);
  });

  it('candidat retiré : hors des paires', () => {
    const ctx = minimalContext({ cache: false });
    ctx.corpus.coreBank = entriesOf(['sante-q01']);
    ctx.corpus.candidates.find((c) => c.id === 'martin')!.status = 'withdrawn';
    const r = computeCoreReport(ctx.corpus, undefined);
    expect(r.declared).toBe(1);
    expect(r.pairs.every((p) => p.candidate === 'dupont')).toBe(true);
  });
});
