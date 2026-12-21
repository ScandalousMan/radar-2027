// @vitest-environment node
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse, stringify } from 'yaml';
import { CandidateDetailSchema, MainDatasetSchema, VersionRegistrySchema } from '@/core/dataset';
import { openCache } from './lib/cache';
import { resolvePaths } from './lib/cli';
import { loadCorpus } from './lib/corpus';
import { buildDetail, buildMain, serialize } from './lib/publish/build';
import { publish } from './publish';
import { validate } from './validate';

async function tempFixture() {
  const dir = await mkdtemp(join(tmpdir(), 'radar-publish-'));
  await cp(join(process.cwd(), 'data', 'fixtures', 'minimal'), dir, { recursive: true });
  return resolvePaths({ corpus: dir });
}

const json = async (file: string) => JSON.parse(await readFile(file, 'utf8'));

describe('data:publish', () => {
  it('première publication : différence sans --next refusée, --dry-run sans écriture, puis --next', async () => {
    const paths = await tempFixture();
    await expect(publish(paths, { date: '2026-11-10' })).rejects.toThrow(/--next/);
    const dry = await publish(paths, { dryRun: true, date: '2026-11-10' });
    expect(dry.kind).toBe('dry-run');
    expect(existsSync(join(paths.publishedDir, 'versions', '1'))).toBe(false);

    const r = await publish(paths, { next: true, date: '2026-11-10' });
    expect(r).toMatchObject({ kind: 'published', version: 1 });
    const registry = VersionRegistrySchema.parse(await json(join(paths.publishedDir, 'versions.json')));
    expect(registry.current).toBe(1);
    const main = MainDatasetSchema.parse(await json(join(paths.publishedDir, 'versions', '1', 'main.json')));
    expect(main.candidates).toHaveLength(2);
    CandidateDetailSchema.parse(await json(join(paths.publishedDir, 'versions', '1', 'candidates', 'dupont.json')));
    const eco = parse(await readFile(join(paths.corpusDir, 'questions', 'economie.yaml'), 'utf8'));
    expect(eco[0].introducedIn).toBe(1);
    expect((await validate(paths)).violations).toEqual([]);

    // Rien à publier ensuite.
    await expect(publish(paths, { next: true, date: '2026-11-11' })).rejects.toThrow(/Rien à publier/);
  });

  it('conserve commentaires, guillemets et lignes vides des fichiers de questions : seules les lignes introducedIn sont ajoutées', async () => {
    const paths = await tempFixture();
    const file = join(paths.corpusDir, 'questions', 'economie.yaml');
    const original = (await readFile(file, 'utf8'))
      .replace('- id: economie-q01', '# En-tête de traçabilité.\n\n# Relecture du 2026-11-10 : validé.\n- id: economie-q01')
      .replace('  text: Énoncé de test numéro 1 du thème Économie.', '  text: "Énoncé de test numéro 1 du thème Économie."')
      .replace('- id: economie-q02', '\n# Texte d’origine : ancien énoncé.\n- id: economie-q02');
    await writeFile(file, original);

    await publish(paths, { next: true, date: '2026-11-10' });
    const after = await readFile(file, 'utf8');
    // Retirer les lignes ajoutées redonne exactement le fichier d'origine.
    expect(after.split('\n').filter((l) => l !== '  introducedIn: 1').join('\n')).toBe(original);
    expect(after).toContain('# Relecture du 2026-11-10 : validé.\n- id: economie-q01');
    expect(after).toContain('  introducedIn: 1\n\n# Texte d’origine : ancien énoncé.\n- id: economie-q02');
    // 009 : seules les questions de la banque active reçoivent introducedIn.
    const main = await json(join(paths.publishedDir, 'versions', '1', 'main.json'));
    const published = new Set(main.questions.map((q: { id: string }) => q.id));
    for (const q of parse(after) as { id: string; introducedIn?: number }[]) expect(q.introducedIn).toBe(published.has(q.id) ? 1 : undefined);
  });

  it('un octet modifié dans une version publiée ⇒ PUB-IMMUTABLE', async () => {
    const paths = await tempFixture();
    await publish(paths, { next: true, date: '2026-11-10' });
    const file = join(paths.publishedDir, 'versions', '1', 'main.json');
    await writeFile(file, (await readFile(file, 'utf8')).replace('"version":1', '"version":1 '));
    expect((await validate(paths)).violations.map((v) => v.rule)).toContain('PUB-IMMUTABLE');
  });

  it('nouvelle version après retrait d’une question : retiredIn posé, refus d’écrasement', async () => {
    const paths = await tempFixture();
    await publish(paths, { next: true, date: '2026-11-10' });
    const v1 = await json(join(paths.publishedDir, 'versions', '1', 'main.json'));
    const file = join(paths.corpusDir, 'questions', 'economie.yaml');
    const qs = parse(await readFile(file, 'utf8'));
    // Question publiée en v1 sans position connue (complément de plancher) : on la retire du corpus.
    const retiredIdx = qs.findIndex((q: { id: string }) => q.id !== 'economie-q01' && q.id !== 'economie-q02' && v1.questions.some((p: { id: string }) => p.id === q.id));
    // Question publiée en v1 qui passera en réserve : aucune, la fixture n'en a pas ; une question absente reste sans retiredIn.
    const unpublishedIdx = qs.findIndex((q: { id: string }) => !v1.questions.some((p: { id: string }) => p.id === q.id));
    qs.push({ ...qs[9], id: 'economie-q11', polarity: '-', text: 'Énoncé de test numéro 11 du thème Économie.', introducedIn: undefined });
    qs.push({ ...qs[0], id: 'economie-q12', polarity: '+', text: 'Énoncé de test numéro 12 du thème Économie.', introducedIn: undefined });
    qs[retiredIdx].status = 'retired';
    await writeFile(file, stringify(qs));
    const r = await publish(paths, { next: true, date: '2026-11-12' });
    expect(r.version).toBe(2);
    const after = parse(await readFile(file, 'utf8'));
    expect(after[retiredIdx].retiredIn).toBe(2);
    expect(after[unpublishedIdx].retiredIn).toBeUndefined();
    const v2 = await json(join(paths.publishedDir, 'versions', '2', 'main.json'));
    for (const q of after as { id: string; introducedIn?: number }[])
      if (v2.questions.some((p: { id: string }) => p.id === q.id) && !v1.questions.some((p: { id: string }) => p.id === q.id)) expect(q.introducedIn).toBe(2);

    // Le dossier de la version suivante existe déjà ⇒ refus.
    const { mkdir } = await import('node:fs/promises');
    await mkdir(join(paths.publishedDir, 'versions', '3'), { recursive: true });
    qs[8].status = 'draft';
    await writeFile(file, stringify(parse(await readFile(file, 'utf8')).map((q: { id: string; status: string }) => (q.id === 'economie-q12' ? { ...q, status: 'draft' } : q))));
    await expect(publish(paths, { next: true, date: '2026-11-13' })).rejects.toThrow();
  });

  it('009 : --dry-run écrit le rapport de couverture et n’écrit rien sous public/data', async () => {
    const paths = await tempFixture();
    const dry = await publish(paths, { dryRun: true, date: '2026-11-10' });
    expect(dry.activeBank.k).toBe(1);
    expect(dry.report.version).toBe(1);
    expect(existsSync(join(paths.reportsDir, 'fixtures', 'couverture-v1.json'))).toBe(true);
    expect(await readFile(join(paths.reportsDir, 'fixtures', 'couverture-v1.md'), 'utf8')).toMatch(/^# Rapport de couverture — version 1/);
    expect(existsSync(join(paths.publishedDir, 'versions', '1'))).toBe(false);
    const report = await json(join(paths.reportsDir, 'fixtures', 'couverture-v1.json'));
    expect(report.minQuestionCoverage).toBe(1);
    expect(report.themes).toHaveLength(3);
  });

  it('009 : --min-coverage sous le minimum calculé refusé ; au-dessus accepté', async () => {
    const paths = await tempFixture();
    await expect(publish(paths, { dryRun: true, minCoverage: 0 })).rejects.toThrow(/min-coverage 0 refusé/);
    const dry = await publish(paths, { dryRun: true, minCoverage: 2, date: '2026-11-10' });
    expect(dry.activeBank.k).toBe(2);
  });

  it('refuse sans cache ou avec un texte manquant', async () => {
    const paths = await tempFixture();
    await rm(join(paths.cacheDir, 'fb53cdcf9ca10dcabaf9bb3bffb22249dd397d7583638c030014b92d3cafa8b2.txt'));
    await expect(publish(paths, { next: true })).rejects.toThrow(/martin-declaration-candidature/);
    await rm(paths.cacheDir, { recursive: true });
    await expect(publish(paths, { next: true })).rejects.toThrow(/cache des sources absent/);
  });

  it('refuse au-delà de 256 versions', async () => {
    const paths = await tempFixture();
    const entry = (n: number) => ({ number: n, publishedAt: '2026-11-10', questionCount: 1, candidateCount: 1, mainHash: `sha256:${'a'.repeat(64)}`, detailHashes: {} });
    await writeFile(join(paths.publishedDir, 'versions.json'), JSON.stringify({ current: 256, versions: Array.from({ length: 256 }, (_, i) => entry(i + 1)) }));
    await expect(publish(paths, { next: true })).rejects.toThrow();
  });
});

// 011 T054 : corpus entièrement fictif (« Candidat A », « Candidat B »).
describe('data:publish, Exemplarité (011)', () => {
  const DATE = '2027-01-15';
  async function exemplarityFixture(options: { legal?: boolean } = {}) {
    const dir = await mkdtemp(join(tmpdir(), 'radar-publish-exem-'));
    await cp(join(process.cwd(), 'data', 'fixtures', 'exemplarite'), dir, { recursive: true });
    const paths = resolvePaths({ corpus: dir });
    if (options.legal !== false) {
      await mkdir(paths.relecturesDir, { recursive: true });
      await writeFile(join(paths.relecturesDir, '2027-01-14-exemplarite-juridique.md'), '# Relecture juridique fictive de test\n');
    }
    return paths;
  }
  const edit = async (file: string, from: string | RegExp, to: string) => {
    const text = await readFile(file, 'utf8');
    expect(text).toMatch(from);
    await writeFile(file, text.replace(from, to));
  };
  const mainOf = async (paths: Awaited<ReturnType<typeof exemplarityFixture>>, v: number) => MainDatasetSchema.parse(await json(join(paths.publishedDir, 'versions', String(v), 'main.json')));

  it('thème actif et 6 questions actives : règles 5 et bloc, sans brouillon, élément clos, force ni relecture', async () => {
    const paths = await exemplarityFixture();
    await publish(paths, { next: true, date: DATE });
    const main = await mainOf(paths, 1);
    expect(main.selectionRules).toBe(5);
    expect(main.themes.map((t) => t.id)).toEqual(['economie', 'sante', 'environnement']);
    expect(main.questions.some((q) => q.id.startsWith('exemplarite'))).toBe(false);
    const ex = main.exemplarity!;
    expect(ex.questions.map((q) => q.id)).toEqual([1, 2, 3, 4, 5, 6].map((n) => `exemplarite-q0${n}`));
    expect(ex.elements['candidat-a']!.map((e) => e.id)).toEqual(['candidat-a-exe-001', 'candidat-a-exe-002', 'candidat-a-exe-003']);
    expect(ex.elements['candidat-b']).toEqual([]);
    expect(ex.checkedAt).toEqual({ 'candidat-a': '2027-01-12', 'candidat-b': '2027-01-13' });
    expect(Object.keys(ex.sources).sort()).toEqual(['candidat-a-communique-fictif', 'candidat-a-decision-fictive', 'candidat-a-message-fictif', 'personne-fictive-decision']);
    expect(ex.elements['candidat-a']![1]!.officialAnnouncement).toEqual({ by: 'parquet', at: '2026-05-14' });
    // Rien de ce qui touche à la relecture, à la force, à l'historique ou aux éléments non publiables.
    const text = await readFile(join(paths.publishedDir, 'versions', '1', 'main.json'), 'utf8');
    expect(text).not.toMatch(/"(strength|force|history|author|reviewer|reviewedHash|outcome|status":"(draft|reviewed))"/);
    expect(text).not.toMatch(/exe-004|exe-005|relecteur-1/);
    // introducedIn posé sur les questions du bloc ; corpus toujours conforme.
    for (const q of parse(await readFile(join(paths.corpusDir, 'questions', 'exemplarite.yaml'), 'utf8')) as { introducedIn?: number }[]) expect(q.introducedIn).toBe(1);
    expect((await validate(paths)).violations).toEqual([]);
    await expect(publish(paths, { next: true, date: '2027-01-16' })).rejects.toThrow(/Rien à publier/);
  });

  it('thème en brouillon : règles 4, aucun bloc, aucun contrôle d’Exemplarité ; même jeu politique', async () => {
    const paths = await exemplarityFixture({ legal: false });
    await edit(join(paths.corpusDir, 'themes.yaml'), /order: 3\n {2}status: active/, 'order: 3\n  status: draft');
    await rm(join(paths.corpusDir, 'revues-perimetre.yaml'));
    await publish(paths, { next: true, date: DATE });
    const main = await mainOf(paths, 1);
    expect(main.selectionRules).toBe(4);
    expect(main).not.toHaveProperty('exemplarity');
    expect(await readFile(join(paths.publishedDir, 'versions', '1', 'main.json'), 'utf8')).not.toMatch(/xemplarit/);

    const active = await exemplarityFixture();
    await publish(active, { next: true, date: DATE });
    const { exemplarity, ...political } = await mainOf(active, 1);
    expect(exemplarity).toBeDefined();
    expect({ ...political, selectionRules: 4 }).toEqual(main);

    // Activer le thème suffit à créer la version suivante, en règles 5.
    await edit(join(paths.corpusDir, 'themes.yaml'), 'status: draft', 'status: active');
    await cp(join(active.corpusDir, 'revues-perimetre.yaml'), join(paths.corpusDir, 'revues-perimetre.yaml'));
    await expect(publish(paths, { next: true, date: DATE })).rejects.toThrow(/EXEM-LEGAL/);
    await cp(active.relecturesDir, paths.relecturesDir, { recursive: true });
    const r = await publish(paths, { next: true, date: DATE });
    expect(r.differences).toEqual(["bloc d'Exemplarité ajouté (6 questions, règles 5)"]);
    expect((await mainOf(paths, 2)).selectionRules).toBe(5);
  });

  it('EXEM-LEGAL, EXEM-FRESH et EXEM-JOURNAL refusent ensemble avant toute écriture, simulation comprise', async () => {
    const paths = await exemplarityFixture({ legal: false });
    await edit(join(paths.corpusDir, 'exemplarite', 'candidat-a.yaml'), 'verifiedAt: 2027-01-12', 'verifiedAt: 2027-01-09');
    for (const ext of ['yaml', 'md']) await rm(join(paths.researchDir, 'journaux', `2027-01-13-candidat-b-exemplarite.${ext}`));
    for (const options of [{ next: true }, { dryRun: true }]) {
      const error = await publish(paths, { ...options, date: DATE }).catch((e: Error) => e);
      expect((error as Error).message).toMatch(/3 contrôle\(s\)[\s\S]*EXEM-FRESH candidat-a-exe-001[\s\S]*EXEM-JOURNAL candidat-b[\s\S]*EXEM-LEGAL relectures/);
    }
    expect(existsSync(join(paths.publishedDir, 'versions'))).toBe(false);
    expect(await readFile(join(paths.corpusDir, 'questions', 'exemplarite.yaml'), 'utf8')).not.toContain('introducedIn');
  });

  it('une relecture juridique vide ou mal nommée ne lève pas EXEM-LEGAL', async () => {
    const paths = await exemplarityFixture({ legal: false });
    await mkdir(paths.relecturesDir, { recursive: true });
    await writeFile(join(paths.relecturesDir, '2027-01-14-exemplarite-juridique.md'), '\n');
    await writeFile(join(paths.relecturesDir, 'exemplarite-juridique.md'), 'x');
    await expect(publish(paths, { dryRun: true, date: DATE })).rejects.toThrow(/EXEM-LEGAL/);
  });

  it('un contrôle factice en échec refuse la publication sans rien écrire', async () => {
    const paths = await tempFixture();
    const checks = [{ code: 'FACTICE', run: (_: unknown, at: string) => [{ rule: 'FACTICE', severity: 'error' as const, entity: { kind: 'bank' as const, id: 'banque' }, message: `refus du ${at}` }] }];
    for (const options of [{ next: true }, { dryRun: true }]) await expect(publish(paths, { ...options, date: '2026-11-10', checks })).rejects.toThrow(/FACTICE banque : refus du 2026-11-10/);
    expect(existsSync(join(paths.publishedDir, 'versions'))).toBe(false);
  });

  it('élément clos à la version suivante : il disparaît du bloc', async () => {
    const paths = await exemplarityFixture();
    await publish(paths, { next: true, date: DATE });
    const file = join(paths.corpusDir, 'exemplarite', 'candidat-a.yaml');
    const elements = parse(await readFile(file, 'utf8'));
    elements[1].outcome = 'classement';
    const { elementHash } = await import('./lib/exemplarity');
    const { ExElementSchema } = await import('./lib/schema');
    elements[1].reviewedHash = elementHash(ExElementSchema.parse(elements[1]));
    await writeFile(file, stringify(elements));
    const r = await publish(paths, { next: true, date: '2027-01-20' });
    expect(r.differences).toEqual(["éléments d'Exemplarité changés pour candidat-a", "sources de l'Exemplarité modifiées"]);
    const v2 = await mainOf(paths, 2);
    expect(v2.exemplarity!.elements['candidat-a']!.map((e) => e.id)).toEqual(['candidat-a-exe-001', 'candidat-a-exe-003']);
    expect(Object.keys(v2.exemplarity!.sources)).not.toContain('candidat-a-communique-fictif');
  });
});

describe('projection publiée (006 contracts/corpus-delta.md)', () => {
  it('ni dimensions ni dimension dans main.json et les fichiers de détail', () => {
    const root = join(process.cwd(), 'data', 'fixtures', 'minimal');
    const { corpus } = loadCorpus(join(root, 'corpus'));
    corpus.themes[0]!.dimensions = [
      { id: 'choix', label: 'Choix', negative: 'a', positive: 'b' },
      { id: 'moyens', label: 'Moyens', negative: 'c', positive: 'd' },
    ];
    for (const q of corpus.questions.get(corpus.themes[0]!.id)!) q.dimension = 'choix';
    const options = { version: 1, publishedAt: '2026-11-15', cache: openCache(join(root, 'cache')) };
    const main = serialize(buildMain(corpus, options));
    expect(main).toContain(`"${corpus.themes[0]!.id}"`);
    expect(main).not.toMatch(/"dimensions?"/);
    for (const c of corpus.candidates) expect(serialize(buildDetail(corpus, c.id, options))).not.toMatch(/"dimensions?"/);
  });
});
