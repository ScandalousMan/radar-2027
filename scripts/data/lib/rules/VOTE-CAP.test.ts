// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { positionHash } from '../positions';
import { minimalContext } from './testing';
import { isScrutinUrl, VOTE_CAP } from './VOTE-CAP';

const SCRUTIN = 'https://www.assemblee-nationale.fr/dyn/17/scrutins/468';
const ID = 'dupont/economie-q01';

/** Fixture minimale où dupont/economie-q01 (relue, auteur adrien, relecteur relecteur-1) repose sur un scrutin seul. */
function voteOnly(value: 1 | 2 | -2 = 2) {
  const ctx = minimalContext({ cache: false });
  const source = ctx.corpus.sources.get('dupont')!.find((s) => s.id === 'dupont-programme-2027')!;
  source.url = SCRUTIN;
  const position = ctx.corpus.positions.get('dupont')!.find((p) => p.question === 'economie-q01')!;
  position.value = value;
  return { ctx, position, source };
}

const EXCEPTION = { by: 'relecteur-1', at: '2026-12-22', reason: 'Vote personnel contre son groupe.' };

describe('VOTE-CAP', () => {
  it('fixture minimale conforme', () => {
    expect(VOTE_CAP.run(minimalContext({ cache: false }))).toEqual([]);
  });

  it('±2 relu sur un scrutin seul : erreur sur la position', () => {
    for (const value of [2, -2] as const) {
      const { ctx } = voteOnly(value);
      expect(VOTE_CAP.run(ctx)).toMatchObject([{ rule: 'VOTE-CAP', severity: 'error', entity: { kind: 'position', id: ID } }]);
    }
  });

  it('±1 sur un scrutin seul, ou ±2 en brouillon : aucune erreur', () => {
    expect(VOTE_CAP.run(voteOnly(1).ctx)).toEqual([]);
    const { ctx, position } = voteOnly(2);
    position.status = 'draft';
    expect(VOTE_CAP.run(ctx)).toEqual([]);
  });

  it('±2 avec une seconde source qui n’est pas un scrutin : aucune erreur', () => {
    const { ctx, position } = voteOnly(2);
    position.sources = [...position.sources, 'dupont-declaration-candidature'];
    expect(VOTE_CAP.run(ctx)).toEqual([]);
  });

  it('compte rendu de séance (declaration_vote hors scrutin) : non plafonné', () => {
    const { ctx, source } = voteOnly(2);
    source.url = 'https://www.senat.fr/seances/s202605/s20260512/s20260512.html';
    expect(VOTE_CAP.run(ctx)).toEqual([]);
  });

  it('exception motivée décidée par le relecteur : admise', () => {
    const { ctx, position } = voteOnly(2);
    position.voteCapException = { ...EXCEPTION };
    expect(VOTE_CAP.run(ctx)).toEqual([]);
  });

  it('exception décidée par l’auteur ou par un tiers : erreur', () => {
    for (const by of ['adrien', 'relecteur-2']) {
      const { ctx, position } = voteOnly(2);
      position.voteCapException = { ...EXCEPTION, by };
      const [v, ...rest] = VOTE_CAP.run(ctx);
      expect(rest).toEqual([]);
      expect(v).toMatchObject({ entity: { id: ID } });
      expect(v!.message).toContain(by);
    }
  });

  it('exception sans objet (±1, ou source non scrutin) : erreur', () => {
    const a = voteOnly(1);
    a.position.voteCapException = { ...EXCEPTION };
    expect(VOTE_CAP.run(a.ctx).map((v) => v.message)).toEqual([expect.stringContaining('sans objet')]);
    const b = voteOnly(2);
    b.source.url = 'https://exemple.fr/dupont/programme-2027';
    b.position.voteCapException = { ...EXCEPTION };
    expect(VOTE_CAP.run(b.ctx).map((v) => v.message)).toEqual([expect.stringContaining('sans objet')]);
  });

  it('l’exception entre dans l’empreinte de relecture, son absence ne change rien', () => {
    const base = { value: 2 as const, sources: ['s'], quote: 'q' };
    expect(positionHash(base)).toBe(positionHash({ ...base, voteCapException: undefined }));
    const withE = positionHash({ ...base, voteCapException: EXCEPTION });
    expect(withE).not.toBe(positionHash(base));
    expect(positionHash({ ...base, voteCapException: { ...EXCEPTION, reason: 'Autre motif.' } })).not.toBe(withE);
  });

  it('isScrutinUrl : Assemblée (www., questions.), Sénat, Parlement européen ; pas les comptes rendus', () => {
    expect(isScrutinUrl('https://data.europarl.europa.eu/distribution/doc/PV-9-2023-06-14-RCV_fr.xml')).toBe(true);
    expect(isScrutinUrl('https://www.europarl.europa.eu/doceo/document/PV-10-2025-01-21-RCV_FR.pdf')).toBe(true);
    expect(isScrutinUrl('https://www.europarl.europa.eu/doceo/document/CRE-9-2023-06-13_FR.html')).toBe(false);
    expect(isScrutinUrl('https://www.assemblee-nationale.fr/dyn/16/scrutins/1234')).toBe(true);
    expect(isScrutinUrl('https://questions.assemblee-nationale.fr/dyn/17/scrutins/3598')).toBe(true);
    expect(isScrutinUrl('https://www.senat.fr/scrutin-public/2026/scr2026-43.html')).toBe(true);
    expect(isScrutinUrl('https://www.assemblee-nationale.fr/dyn/17/comptes-rendus/seance/x')).toBe(false);
    expect(isScrutinUrl('https://exemple.fr/www.senat.fr/scrutin-public/x')).toBe(false);
  });
});
