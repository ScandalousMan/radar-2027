// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { minimalContext } from './testing';
import { VOTE_SRC } from './VOTE-SRC';

const GROUP = { id: 'PO1', legislature: 17, name: 'Groupe fictif', verifiedOn: 'https://www.assemblee-nationale.fr/dyn/17/scrutins/1' };

function ctxWithVote() {
  const ctx = minimalContext({ cache: false });
  const source = ctx.corpus.sources.get('dupont')!.find((s) => s.id === 'dupont-programme-2027')!;
  source.url = 'https://questions.assemblee-nationale.fr/dyn/17/scrutins/1234#liste-des-votes';
  source.publishedAt = { date: '2025-04-02', precision: 'day' };
  source.vote = { candidate: 'dupont', object: 'objet', sense: 'pour', group: 'PO1', split: { pour: 1, contre: 0, abstention: 0 } };
  ctx.corpus.assemblyGroups = [{ ...GROUP }];
  return { ctx, source };
}

const messages = (ctx: ReturnType<typeof minimalContext>) => VOTE_SRC.run(ctx).map((v) => v.message);

describe('VOTE-SRC', () => {
  it('fixture minimale et vote conforme : aucune erreur', () => {
    expect(VOTE_SRC.run(minimalContext({ cache: false }))).toEqual([]);
    expect(VOTE_SRC.run(ctxWithVote().ctx)).toEqual([]);
  });

  it('vote sur une page qui n’est pas un scrutin de l’Assemblée', () => {
    const { ctx, source } = ctxWithVote();
    source.url = 'https://www.senat.fr/scrutin-public/2026/scr2026-43.html';
    expect(VOTE_SRC.run(ctx)).toMatchObject([{ rule: 'VOTE-SRC', entity: { kind: 'source', id: 'dupont-programme-2027' } }]);
  });

  it('candidat hors de la source, date au mois, groupe inconnu ou d’une autre législature', () => {
    const a = ctxWithVote();
    a.source.vote!.candidate = 'martin';
    expect(messages(a.ctx)).toEqual([expect.stringContaining('martin')]);
    const b = ctxWithVote();
    b.source.publishedAt = { date: '2025-04', precision: 'month' };
    expect(messages(b.ctx)).toEqual([expect.stringContaining('au jour près')]);
    const c = ctxWithVote();
    c.source.vote!.group = 'PO2';
    expect(messages(c.ctx)).toEqual([expect.stringContaining('PO2 absent')]);
    const d = ctxWithVote();
    d.ctx.corpus.assemblyGroups = [{ ...GROUP, legislature: 16, verifiedOn: 'https://www.assemblee-nationale.fr/dyn/16/scrutins/1' }];
    expect(messages(d.ctx)).toEqual([expect.stringContaining('16e législature, scrutin de la 17e')]);
  });

  it('table des groupes : doublon, vérification hors législature', () => {
    const { ctx } = ctxWithVote();
    ctx.corpus.assemblyGroups = [{ ...GROUP }, { ...GROUP }, { ...GROUP, id: 'PO3', verifiedOn: 'https://www.assemblee-nationale.fr/dyn/16/scrutins/1' }];
    expect(messages(ctx)).toEqual([expect.stringContaining('PO1 en double'), expect.stringContaining('PO3 : verifiedOn')]);
  });
});
