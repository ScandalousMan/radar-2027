// @vitest-environment node
// 011 T011, T054 : contrôles de publication, sur la fixture Exemplarité fictive.
import { describe, expect, it } from 'vitest';
import type { RuleContext } from '../rules/types';
import { violation } from '../rules/types';
import { elementOf, exemplarityContext, minimalContext } from '../rules/testing';
import { PUBLISH_CHECKS, refusal, runPublishChecks } from './checks';

const DATE = '2027-01-15';
const legal = <T extends RuleContext>(ctx: T): T => Object.assign(ctx, { legalReviews: ['2027-01-14-exemplarite-juridique.md'] });
const refused = (ctx: RuleContext) => runPublishChecks(ctx, DATE).map((v) => [v.rule, v.entity.id]);

describe('contrôles de publication', () => {
  it('cadre : tous les contrôles s’exécutent avec la date, chaque violation figure dans le refus', () => {
    const seen: string[] = [];
    const check = (code: string) => ({ code, run: (_: RuleContext, at: string) => (seen.push(at), [violation(code, 'bank', 'banque', `message ${code}`)]) });
    const out = runPublishChecks(minimalContext(), DATE, [check('A'), check('B')]);
    expect(seen).toEqual([DATE, DATE]);
    expect(refusal(out)).toBe('Publication refusée : 2 contrôle(s) en échec.\n  ✗ A banque : message A\n  ✗ B banque : message B');
    expect(PUBLISH_CHECKS.map((c) => c.code)).toEqual(['EXEM-FRESH', 'EXEM-JOURNAL', 'EXEM-LEGAL']);
  });

  it('sans bloc à publier : muets, même sans revue, journal ni relecture juridique', () => {
    expect(refused(minimalContext())).toEqual([]);
    const draft = exemplarityContext();
    draft.corpus.exemplarity.themes[0]!.status = 'draft';
    draft.corpus.perimeterReviews = [];
    expect(refused(draft)).toEqual([]);
  });

  it('bloc complet et relu : accepté', () => expect(refused(legal(exemplarityContext()))).toEqual([]));

  it('EXEM-LEGAL : refus sans relecture juridique', () => expect(refused(exemplarityContext())).toEqual([['EXEM-LEGAL', 'relectures']]));

  it('EXEM-FRESH : élément publiable vérifié avant la fin de la dernière revue ; clos et brouillons ignorés', () => {
    const ctx = legal(exemplarityContext());
    for (const n of [1, 2, 4, 5]) elementOf(ctx, n).verifiedAt = '2027-01-09';
    elementOf(ctx, 2).verifiedAt = '2027-01-10';
    expect(refused(ctx)).toEqual([['EXEM-FRESH', 'candidat-a-exe-001']]);
  });

  it('EXEM-JOURNAL : chaque déclaré, et lui seul, a sa recherche terminée depuis le début de la revue', () => {
    const journalB = '2027-01-13-candidat-b-exemplarite';
    const edits: ((ctx: ReturnType<typeof exemplarityContext>) => void)[] = [
      (ctx) => ctx.research.journals.delete(journalB),
      (ctx) => (ctx.research.journals.get(journalB)!.state = 'interrupted'),
      (ctx) => (ctx.research.journals.get(journalB)!.completedAt = '2026-11-07'),
      (ctx) => (ctx.research.journals.get(journalB)!.scope.themes = ['exemplarite', 'sante']),
      (ctx) => (ctx.research.journals.get(journalB)!.scope.personalities = ['candidat-a', 'candidat-b']),
    ];
    for (const edit of edits) {
      const ctx = legal(exemplarityContext());
      edit(ctx);
      expect(refused(ctx)).toEqual([['EXEM-JOURNAL', 'candidat-b']]);
      ctx.corpus.candidates.find((c) => c.id === 'candidat-b')!.status = 'withdrawn';
      expect(refused(ctx)).toEqual([]);
    }
  });

  it('sans revue arbitrée : refus', () => {
    const ctx = legal(exemplarityContext());
    delete ctx.corpus.perimeterReviews[0]!.arbitratedAt;
    expect(refused(ctx)).toEqual([['EXEM-FRESH', 'candidat-a-exe-001'], ['EXEM-FRESH', 'candidat-a-exe-002'], ['EXEM-FRESH', 'candidat-a-exe-003'], ['EXEM-JOURNAL', 'revues-perimetre.yaml']]);
  });
});
