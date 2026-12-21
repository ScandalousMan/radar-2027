// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { minimalMainDataset, minimalMainDatasetV2, minimalMainDatasetV3, minimalMainDatasetV5 } from './fixture';
import { CandidateDetailSchema, MainDatasetSchema, VersionRegistrySchema } from './schema';
import type { MainDataset } from './types';

const ok = (ds: unknown) => MainDatasetSchema.safeParse(ds).success;

describe('MainDatasetSchema', () => {
  it('accepte le jeu minimal', () => {
    expect(MainDatasetSchema.safeParse(minimalMainDataset()).error).toBeUndefined();
  });

  it.each<[string, (ds: MainDataset) => void]>([
    ['ordre de thème non contigu', (ds) => void (ds.themes[1]!.order = 5)],
    ['plus de 24 thèmes', (ds) => void (ds.themes = Array.from({ length: 25 }, (_, i) => ({ ...ds.themes[0]!, id: `t-${i}`, order: i })))],
    ['questions non triées', (ds) => void ds.questions.reverse()],
    ['ligne de positions trop courte', (ds) => void (ds.positions.dupont = [null])],
    ['positions manquantes', (ds) => void delete ds.positions.martin],
    ['candidat non déclaré', (ds) => void ((ds.candidates[0] as { status: string }).status = 'withdrawn')],
    ['clé inconnue', (ds) => void ((ds as Record<string, unknown>).extra = 1)],
    ['valeur hors échelle', (ds) => void ((ds.positions.dupont as unknown[])[0] = [3, 'p'])],
  ])('rejette : %s', (_, mutate) => {
    const ds = minimalMainDataset();
    mutate(ds);
    expect(ok(ds)).toBe(false);
  });
});

describe('MainDatasetSchema, règles de sélection 2 (007)', () => {
  it('accepte la forme règles 2', () => {
    expect(MainDatasetSchema.safeParse(minimalMainDatasetV2()).error).toBeUndefined();
  });

  it.each<[string, (ds: MainDataset) => void]>([
    ['règles 5', (ds) => void ((ds as { selectionRules: number }).selectionRules = 5)],
    ['règles 3 sans minQuestionCoverage ni couverture', (ds) => void ((ds as { selectionRules: number }).selectionRules = 3)],
    ['couverture hors règles 3', (ds) => void (ds.questions[0]!.coverage = 1)],
    ['minQuestionCoverage hors règles 3', (ds) => void (ds.minQuestionCoverage = 1)],
    ['règles 2 avec une question sans enjeu', (ds) => void delete ds.questions[1]!.subject],
    ['forme mixte : enjeu sans selectionRules', (ds) => void delete ds.selectionRules],
    ['enjeu mal formé', (ds) => void (ds.questions[0]!.subject = 'Impôt Revenu')],
  ])('rejette : %s', (_, mutate) => {
    const ds = minimalMainDatasetV2();
    mutate(ds);
    expect(ok(ds)).toBe(false);
  });

  it('accepte les versions 1 à 4 réelles', async () => {
    const { readFileSync } = await import('node:fs');
    for (const v of [1, 2, 3, 4]) {
      const ds = JSON.parse(readFileSync(`public/data/versions/${v}/main.json`, 'utf8'));
      expect(MainDatasetSchema.safeParse(ds).error).toBeUndefined();
    }
  });
});

describe('MainDatasetSchema, règles de sélection 3 (009)', () => {
  it('accepte la forme règles 3', () => {
    expect(MainDatasetSchema.safeParse(minimalMainDatasetV3()).error).toBeUndefined();
  });

  it('compte une position neutre (0) dans la couverture', () => {
    const ds = minimalMainDatasetV3();
    ds.positions['martin']![2] = [0, 'd'];
    ds.questions[2]!.coverage = 2;
    expect(MainDatasetSchema.safeParse(ds).error).toBeUndefined();
  });

  it.each<[string, (ds: MainDataset) => void]>([
    ['règles 3 sans minQuestionCoverage', (ds) => void delete ds.minQuestionCoverage],
    ['minQuestionCoverage nul', (ds) => void (ds.minQuestionCoverage = 0)],
    ['question sans couverture', (ds) => void delete ds.questions[1]!.coverage],
    ['question sans enjeu', (ds) => void delete ds.questions[1]!.subject],
    ['couverture incohérente', (ds) => void (ds.questions[0]!.coverage = 2)],
    [
      'couverture qui omet une position neutre',
      (ds) => {
        ds.positions['martin']![2] = [0, 'd'];
      },
    ],
    [
      '121 questions',
      (ds) => {
        const extra = Array.from({ length: 118 }, (_, i) => ({ id: `zz-${String(i).padStart(3, '0')}`, text: 'Énoncé.', themes: ['sante'], polarity: '+' as const, discriminant: 0, subject: `s${i}`, coverage: 0 }));
        ds.questions.push(...extra);
        for (const id of Object.keys(ds.positions)) ds.positions[id]!.push(...extra.map(() => null));
      },
    ],
  ])('rejette : %s', (_, mutate) => {
    const ds = minimalMainDatasetV3();
    mutate(ds);
    expect(ok(ds)).toBe(false);
  });
});

describe('MainDatasetSchema, règles 5 et Exemplarité (011 T045)', () => {
  it('accepte les règles 5 avec bloc, y compris un candidat sans fait relevé', () => {
    expect(MainDatasetSchema.safeParse(minimalMainDatasetV5()).error).toBeUndefined();
  });

  it.each<[string, (ds: MainDataset) => void]>([
    ['règles 5 sans bloc', (ds) => delete ds.exemplarity],
    ['bloc en règles 4', (ds) => (ds.selectionRules = 4)],
    ['règles 5 sans minQuestionCoverage', (ds) => delete ds.minQuestionCoverage],
    ['moins de 6 questions', (ds) => ds.exemplarity!.questions.pop()],
    ['question en double', (ds) => (ds.exemplarity!.questions[1]!.id = ds.exemplarity!.questions[0]!.id)],
    ['question aussi politique', (ds) => (ds.exemplarity!.questions[0]!.id = ds.questions[0]!.id)],
    ['critère sans catégorie', (ds) => (ds.exemplarity!.questions[0]!.criterion.categories = [])],
    ['critère sans domaine', (ds) => (ds.exemplarity!.questions[0]!.criterion.domains = [])],
    ['candidat non inclus', (ds) => (ds.exemplarity!.elements['candidat-c'] = [])],
    ['candidat sans éléments déclarés', (ds) => delete ds.exemplarity!.elements['candidat-b']],
    ['candidat sans date de vérification', (ds) => delete ds.exemplarity!.checkedAt['candidat-b']],
    ['source absente du bloc', (ds) => (ds.exemplarity!.sources = {})],
    ['procédure au stade d’une condamnation définitive', (ds) => (ds.exemplarity!.elements['candidat-a']![0]!.stage = 'condamnation_definitive')],
    ['procédure sans stade', (ds) => delete ds.exemplarity!.elements['candidat-a']![0]!.stage],
    ['soutien sans support', (ds) => Object.assign(ds.exemplarity!.elements['candidat-a']![0]!, { category: 'soutien_condamne', stage: undefined })],
    ['élément clos (outcome)', (ds) => Object.assign(ds.exemplarity!.elements['candidat-a']![0]!, { outcome: 'relaxe' })],
    ['force publiée', (ds) => Object.assign(ds.exemplarity!.elements['candidat-a']![0]!, { strength: 'faible' })],
    ['thème exemplarite parmi les thèmes politiques', (ds) => ds.themes.push({ ...ds.themes[0]!, id: 'exemplarite', order: 2 })],
  ])('rejette : %s', (_, mutate) => {
    const ds = minimalMainDatasetV5();
    mutate(ds);
    expect(ok(ds)).toBe(false);
  });

  it('les versions 1 à 7 publiées restent acceptées, sans bloc', async () => {
    const { readFileSync } = await import('node:fs');
    for (let v = 1; v <= 7; v++) {
      const parsed = MainDatasetSchema.safeParse(JSON.parse(readFileSync(`public/data/versions/${v}/main.json`, 'utf8')));
      expect(parsed.error, `v${v}`).toBeUndefined();
      expect(parsed.data!.exemplarity).toBeUndefined();
    }
  });
});

describe('VersionRegistrySchema', () => {
  const entry = (number: number) => ({
    number,
    publishedAt: '2026-11-08',
    questionCount: 2,
    candidateCount: 2,
    mainHash: `sha256:${'a'.repeat(64)}`,
    detailHashes: { dupont: `sha256:${'b'.repeat(64)}` },
  });
  it('accepte un registre vide et un registre contigu', () => {
    expect(VersionRegistrySchema.safeParse({ current: 0, versions: [] }).success).toBe(true);
    expect(VersionRegistrySchema.safeParse({ current: 2, versions: [entry(1), entry(2)] }).success).toBe(true);
  });
  it('rejette des numéros non contigus ou au-delà de 256', () => {
    expect(VersionRegistrySchema.safeParse({ current: 2, versions: [entry(1), entry(3)] }).success).toBe(false);
    const many = Array.from({ length: 257 }, (_, i) => entry(i + 1));
    expect(VersionRegistrySchema.safeParse({ current: 257, versions: many }).success).toBe(false);
  });
});

describe('CandidateDetailSchema', () => {
  it('accepte un détail et rejette une position sans source', () => {
    const detail = {
      version: 1,
      candidate: { id: 'dupont', name: 'Jeanne Dupont', party: 'Parti A' },
      sources: {
        'dupont-prog': {
          url: 'https://exemple.fr/p.pdf',
          title: 'Programme',
          kind: 'programme',
          publishedAt: { date: '2026-10', precision: 'month' },
          accessedAt: '2026-11-07',
        },
      },
      positions: {
        'economie-a': { value: -1, level: 'p', quote: 'Citation.', quoteSource: 'dupont-prog', justification: 'J.', sources: ['dupont-prog'] },
      },
    };
    expect(CandidateDetailSchema.safeParse(detail).error).toBeUndefined();
    (detail.positions['economie-a'] as { sources: string[] }).sources = [];
    expect(CandidateDetailSchema.safeParse(detail).success).toBe(false);
  });
});
