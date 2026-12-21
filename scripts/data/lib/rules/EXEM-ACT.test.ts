// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { sourceIndex } from '../positions';
import { EXEM_ACT, registrableDomain } from './EXEM-ACT';
import { SRC_AGGREGATOR } from './SRC-AGGREGATOR';
import { elementOf, exemplarityContext, ids, minimalContext } from './testing';

const codes = (ctx: ReturnType<typeof exemplarityContext>) => EXEM_ACT.run(ctx).map((v) => [v.entity.id, /^\(\d\)/.exec(v.message)?.[0]]);
const A = 'candidat-a-exe-002';
const press = (...n: ('un' | 'deux')[]) => n.map((x) => ({ source: `candidat-a-presse-${x}`, nature: 'presse' as const }));

describe('EXEM-ACT', () => {
  it('fixture Exemplarité conforme ; muette sans Exemplarité', () => {
    expect(codes(exemplarityContext())).toEqual([]);
    expect(ids(EXEM_ACT, minimalContext())).toEqual([]);
  });

  // Trois cas obligatoires (US3 scénario 4).
  it('enquête rapportée par une seule source de presse, sans communiqué : refusée', () => {
    const ctx = exemplarityContext();
    const e = elementOf(ctx, 2);
    delete e.officialAnnouncement;
    e.sources = press('un');
    expect(codes(ctx)).toEqual([[A, '(1)'], [A, '(2)']]);
  });

  it('enquête annoncée par un communiqué du parquet : acceptée', () => {
    const ctx = exemplarityContext();
    expect(elementOf(ctx, 2)).toMatchObject({ stage: 'enquete_annoncee', officialAnnouncement: { by: 'parquet' }, sources: [{ nature: 'communique_officiel' }] });
    expect(codes(ctx).filter(([id]) => id === A)).toEqual([]);
  });

  it('deux articles du même domaine enregistrable : refusés', () => {
    const ctx = exemplarityContext();
    sourceIndex(ctx.corpus).get('candidat-a-presse-deux')!.url = 'https://video.journal-un.example/x';
    expect(codes(ctx)).toEqual([['candidat-a-exe-004', '(1)'], ['candidat-a-exe-005', '(1)']]);
  });

  it('même enquête rapportée par deux journaux mais sans annonce officielle : refusée', () => {
    for (const stage of ['enquete_annoncee', 'information_judiciaire'] as const) {
      const ctx = exemplarityContext();
      const e = elementOf(ctx, 2);
      delete e.officialAnnouncement;
      e.stage = stage;
      e.sources = press('un', 'deux');
      expect(codes(ctx)).toEqual([[A, '(2)']]);
    }
  });

  it('annonce appuyée sur la presse : citation de la communication obligatoire', () => {
    const ctx = exemplarityContext();
    const e = elementOf(ctx, 2);
    e.sources = press('un', 'deux');
    e.officialAnnouncement!.source = 'candidat-a-presse-un';
    expect(codes(ctx)).toEqual([[A, '(2)']]);
    e.officialAnnouncement!.quote = 'Le parquet fictif annonce l’ouverture d’une enquête.';
    expect(codes(ctx)).toEqual([]);
  });

  it('personne soutenue : décision exigée', () => {
    const ctx = exemplarityContext();
    elementOf(ctx, 3).sources[1]!.nature = 'communique_officiel';
    expect(codes(ctx)).toEqual([['candidat-a-exe-003', '(3)']]);
  });

  it('source citée hors de sources, ou d’un autre type que fait_judiciaire', () => {
    const ctx = exemplarityContext();
    elementOf(ctx, 3).support!.quoteSource = 'candidat-a-presse-un';
    expect(codes(ctx)).toEqual([['candidat-a-exe-003', '(4)']]);
    const other = exemplarityContext();
    sourceIndex(other.corpus).get('candidat-a-decision-fictive')!.kind = 'declaration_vote';
    expect(codes(other)).toEqual([['candidat-a-exe-001', '(4)']]);
  });

  it('source fait_judiciaire citée par une position politique', () => {
    const ctx = exemplarityContext();
    ctx.corpus.positions.get('candidat-a')![0]!.sources.push('candidat-a-decision-fictive');
    expect(codes(ctx)).toEqual([['candidat-a/economie-q01', '(5)']]);
  });

  it('domaine agrégateur : refusé par SRC-AGGREGATOR, qui couvre tout le registre', () => {
    const ctx = exemplarityContext();
    ctx.corpus.governance!.aggregatorDomains = ['journal-un.example'];
    expect(ids(SRC_AGGREGATOR, ctx)).toEqual(['candidat-a-presse-un']);
  });

  it('registrableDomain', () => {
    expect(['https://www.exemple.fr/a', 'https://video.exemple.fr', 'https://exemple.fr.', 'https://a.service.gouv.fr/x', 'https://www.journal.co.uk/x', 'pas une url'].map(registrableDomain)).toEqual([
      'exemple.fr',
      'exemple.fr',
      'exemple.fr',
      'service.gouv.fr',
      'journal.co.uk',
      null,
    ]);
  });
});
