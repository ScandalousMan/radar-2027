// @vitest-environment node
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeCoreReport, proposeCoreBank, serializeCoreReport, type CoreParams } from '../core-bank';
import { loadCorpus } from '../corpus';
import { DEFAULT_THRESHOLDS } from '../schema';
import { CORE, runCore } from './CORE';
import { minimalContext } from './testing';
import type { RuleContext } from './types';

const SMALL: CoreParams = { size: 9, tolerance: 1, minPerTheme: 2 };

function withCore(): RuleContext {
  const ctx = minimalContext({ cache: false });
  ctx.corpus.coreBank = proposeCoreBank(ctx.corpus, SMALL).questions.map((q) => ({ question: q.id, addedAt: '2026-12-05' }));
  ctx.coreReport = serializeCoreReport(computeCoreReport(ctx.corpus, ctx.research));
  return ctx;
}

describe('CORE', () => {
  it('sans banque-coeur.yaml : muette', () => {
    expect(CORE.run(minimalContext({ cache: false }))).toEqual([]);
  });

  it('liste valide et rapport à jour : aucune erreur', () => {
    expect(runCore(withCore(), SMALL)).toEqual([]);
  });

  it('rapport absent ou périmé', () => {
    const ctx = withCore();
    delete ctx.coreReport;
    expect(runCore(ctx, SMALL).map((v) => v.message)).toEqual(['rapport de la banque cœur absent : lancer pnpm data:core report']);
    const stale = withCore();
    stale.coreReport = stale.coreReport!.replace('"open"', '"known"');
    expect(runCore(stale, SMALL).map((v) => v.message)).toEqual(['rapport de la banque cœur périmé : lancer pnpm data:core report']);
  });

  it('le rapport suit une position nouvellement relue', () => {
    const ctx = withCore();
    const p = [...ctx.corpus.positions.values()].flat().find((x) => x.status === 'reviewed' && ctx.corpus.coreBank!.some((e) => e.question === x.question))!;
    p.status = 'draft';
    expect(runCore(ctx, SMALL).some((v) => v.message.includes('périmé'))).toBe(true);
  });

  it('fixture de violation : défauts de la liste nommés', () => {
    const { corpus, violations } = loadCorpus(join(process.cwd(), 'data', 'fixtures', 'violations', 'CORE', 'corpus'));
    expect(violations).toEqual([]);
    const vs = CORE.run({ corpus, thresholds: corpus.governance?.thresholds ?? DEFAULT_THRESHOLDS });
    const ids = vs.map((v) => v.entity.id);
    expect(ids).toEqual(expect.arrayContaining(['question-inconnue', 'sante-q01', 'economie-q01', 'banque-coeur', 'banque-coeur.json']));
    expect(vs.every((v) => v.rule === 'CORE' && v.severity === 'error')).toBe(true);
  });
});
