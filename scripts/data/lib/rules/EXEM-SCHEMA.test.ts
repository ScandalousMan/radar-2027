// @vitest-environment node
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCorpus } from '../corpus';
import { elementHash } from '../exemplarity';
import { EXEM_SCHEMA } from './EXEM-SCHEMA';
import { elementOf, exemplarityContext, EXEMPLARITY_DIR, ids, minimalContext } from './testing';

describe('EXEM-SCHEMA', () => {
  it('fixture Exemplarité conforme ; muette sans Exemplarité', () => {
    expect(ids(EXEM_SCHEMA, exemplarityContext())).toEqual([]);
    expect(ids(EXEM_SCHEMA, minimalContext())).toEqual([]);
  });

  it('deux thèmes kind: exemplarite, ou un autre identifiant', () => {
    const ctx = exemplarityContext();
    const [theme] = ctx.corpus.exemplarity.themes;
    ctx.corpus.exemplarity.themes.push({ ...theme!, id: 'exemplarite-bis' });
    expect(ids(EXEM_SCHEMA, ctx)).toEqual(['exemplarite-bis', 'exemplarite-bis']);
  });

  it('candidat hors registre, ou différent du nom du fichier', () => {
    const ctx = exemplarityContext();
    ctx.corpus.exemplarity.elements.set('candidat-z', []);
    expect(ids(EXEM_SCHEMA, ctx)).toEqual(['candidat-z']);
    const other = exemplarityContext();
    elementOf(other, 5).candidate = 'candidat-b';
    expect(new Set(ids(EXEM_SCHEMA, other))).toEqual(new Set(['candidat-a-exe-005']));
  });

  it('identifiant mal formé', () => {
    const ctx = exemplarityContext();
    elementOf(ctx, 5).id = 'candidat-a-fait-5';
    expect(ids(EXEM_SCHEMA, ctx)).toEqual(['candidat-a-fait-5']);
  });

  it('relu sans champs de relecture, relu par son auteur', () => {
    const ctx = exemplarityContext();
    elementOf(ctx, 5).status = 'reviewed';
    expect(ids(EXEM_SCHEMA, ctx)).toEqual(['candidat-a-exe-005']);
    const self = exemplarityContext();
    elementOf(self, 1).reviewer = 'adrien';
    expect(ids(EXEM_SCHEMA, self)).toEqual(['candidat-a-exe-001']);
  });

  it('empreinte périmée : tout fait modifié la change, une revérification non', () => {
    const edits: ((e: ReturnType<typeof elementOf>) => void)[] = [
      (e) => (e.stage = 'renvoi'),
      (e) => (e.outcome = 'relaxe'),
      (e) => (e.domain = 'autre'),
      (e) => (e.qualification = 'autre qualification fictive'),
      (e) => (e.court = 'Autre juridiction fictive'),
      (e) => (e.date.date = '2026-05-15'),
      (e) => (e.sentence = 'peine fictive'),
      (e) => (e.officialAnnouncement!.quote = 'Citation fictive.'),
      (e) => (e.sources[0]!.nature = 'presse'),
    ];
    for (const edit of edits) {
      const ctx = exemplarityContext();
      edit(elementOf(ctx, 2));
      expect(ids(EXEM_SCHEMA, ctx)).toEqual(['candidat-a-exe-002']);
    }
    const supported = exemplarityContext();
    elementOf(supported, 3).support!.supported.name = 'Autre personne fictive';
    expect(ids(EXEM_SCHEMA, supported)).toEqual(['candidat-a-exe-003']);
    const ctx = exemplarityContext();
    const e = elementOf(ctx, 2);
    const before = elementHash(e);
    e.verifiedAt = '2027-02-01';
    e.history.push({ at: '2027-02-01', change: 'verified', note: 'Sans changement.' });
    expect(elementHash(e)).toBe(before);
    expect(ids(EXEM_SCHEMA, ctx)).toEqual([]);
  });

  it('élément hors schéma : violation EXEM-SCHEMA au chargement, le reste est chargé', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'radar-exem-'));
    await cp(join(EXEMPLARITY_DIR, 'corpus'), dir, { recursive: true });
    const file = join(dir, 'exemplarite', 'candidat-a.yaml');
    await writeFile(file, (await readFile(file, 'utf8')).replace('category: soutien_condamne', 'category: rumeur'));
    const { corpus, violations } = loadCorpus(dir);
    expect(violations.map((v) => v.rule)).toEqual(['EXEM-SCHEMA']);
    expect(violations[0]!.entity.id).toBe('exemplarite/candidat-a.yaml:[2].category');
    expect(corpus.exemplarity.elements.get('candidat-a')).toHaveLength(4);
  });
});
