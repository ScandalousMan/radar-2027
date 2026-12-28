// @vitest-environment node
import { cp, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse, stringify } from 'yaml';
import { resolvePaths } from './lib/cli';
import { addSource, cacheExplanationDocument, checkSources, main, precisionOf, slugify, type FetchLike } from './source';

async function tempFixture() {
  const dir = await mkdtemp(join(tmpdir(), 'radar-source-'));
  await cp(join(process.cwd(), 'data', 'fixtures', 'minimal'), dir, { recursive: true });
  return resolvePaths({ corpus: dir });
}

const fakeFetch = (status: number): FetchLike => async () => ({
  ok: status < 400,
  status,
  headers: { get: () => 'text/plain' },
  arrayBuffer: async () => new TextEncoder().encode('Texte téléchargé suffisamment long pour être conservé.').buffer as ArrayBuffer,
});

describe('data:source', () => {
  it('déduit la précision et l’identifiant', () => {
    expect(precisionOf('2026')).toBe('year');
    expect(precisionOf('2026-03')).toBe('month');
    expect(precisionOf('2026-03-14')).toBe('day');
    expect(() => precisionOf('14/03/2026')).toThrow();
    expect(slugify('Entretien à « RTL » — 2026')).toBe('entretien-a-rtl-2026');
  });

  it('fetch --from-file : cache, empreinte et entrée YAML', async () => {
    const paths = await tempFixture();
    const txt = join(paths.rootDir, 'texte.txt');
    await writeFile(txt, 'Je propose  d’augmenter le budget de la santé de 10 % par an.');
    const added = await addSource(paths, {
      url: 'https://exemple.fr/martin/tribune',
      candidates: ['martin'],
      kind: 'declaration_vote',
      title: 'Tribune santé',
      published: '2026-10',
      fromFile: txt,
      now: new Date('2026-11-08T10:00:00Z'),
    });
    expect(added.id).toBe('martin-tribune-sante');
    const list = parse(await readFile(join(paths.corpusDir, 'sources', 'martin.yaml'), 'utf8'));
    expect(list.at(-1)).toMatchObject({
      id: 'martin-tribune-sante',
      publishedAt: { date: '2026-10', precision: 'month' },
      accessedAt: '2026-11-08',
      contentHash: added.contentHash,
    });
    const cached = await readFile(join(paths.cacheDir, `${added.contentHash.slice(7)}.txt`), 'utf8');
    expect(cached).toBe("Je propose d'augmenter le budget de la santé de 10 % par an.");
  });

  it('crée le dossier sources/ s’il n’existe pas encore', async () => {
    const paths = await tempFixture();
    const { rm } = await import('node:fs/promises');
    await rm(join(paths.corpusDir, 'sources'), { recursive: true });
    const added = await addSource(paths, { url: 'https://exemple.fr/x', candidates: ['dupont'], kind: 'declaration_vote', title: 'X', published: '2026' }, fakeFetch(200));
    expect(added.file.endsWith(join('sources', 'dupont.yaml'))).toBe(true);
  });

  it('plusieurs candidats ⇒ commun.yaml ; téléchargement via fetch', async () => {
    const paths = await tempFixture();
    const added = await addSource(
      paths,
      { url: 'https://exemple.fr/debat', candidates: ['dupont', 'martin'], kind: 'declaration_vote', title: 'Débat', published: '2026-11-01' },
      fakeFetch(200),
    );
    expect(added.file.endsWith(join('sources', 'commun.yaml'))).toBe(true);
  });

  it('--explication : texte en cache et empreinte, aucune source de candidat écrite', async () => {
    const paths = await tempFixture();
    const before = await readFile(join(paths.corpusDir, 'sources', 'dupont.yaml'), 'utf8');
    const { contentHash } = await cacheExplanationDocument(paths, { url: 'https://exemple.fr/rapport', question: 'economie-q01' }, fakeFetch(200));
    expect(await readFile(join(paths.cacheDir, `${contentHash.slice(7)}.txt`), 'utf8')).toBe('Texte téléchargé suffisamment long pour être conservé.');
    expect(await readFile(join(paths.corpusDir, 'sources', 'dupont.yaml'), 'utf8')).toBe(before);
    expect((await readdir(join(paths.corpusDir, 'sources'))).sort()).toEqual(['dupont.yaml', 'martin.yaml']);
  });

  it('--explication : question inconnue, téléchargement en échec et --candidate refusés', async () => {
    const paths = await tempFixture();
    const url = 'https://exemple.fr/rapport';
    await expect(cacheExplanationDocument(paths, { url, question: 'absente' }, fakeFetch(200))).rejects.toThrow(/Question inconnue : absente/);
    await expect(cacheExplanationDocument(paths, { url, question: 'economie-q01' }, fakeFetch(404))).rejects.toThrow(/--from-file/);
    await expect(main(['fetch', url, '--explication', 'economie-q01', '--candidate', 'dupont', '--corpus', paths.rootDir])).rejects.toThrow(/ne se combine pas avec --candidate/);
  });

  it('refuse une adresse déjà présente et un téléchargement en échec', async () => {
    const paths = await tempFixture();
    const opts = { url: 'https://exemple.fr/dupont/programme-2027', candidates: ['dupont'], kind: 'programme' as const, title: 'X', published: '2026' };
    await expect(addSource(paths, opts, fakeFetch(200))).rejects.toThrow(/déjà enregistrée/);
    await expect(addSource(paths, { ...opts, url: 'https://exemple.fr/404' }, fakeFetch(404))).rejects.toThrow(/--from-file/);
  });

  it('check : empreintes, puis adresses inaccessibles en ligne', async () => {
    const paths = await tempFixture();
    expect(await checkSources(paths)).toEqual({ mismatches: [], missing: [], unreachable: [], recovered: [] });
    const r = await checkSources(paths, { online: true, now: new Date('2026-11-08T00:00:00Z') }, fakeFetch(404));
    expect(r.unreachable).toHaveLength(3);
    const list = parse(await readFile(join(paths.corpusDir, 'sources', 'martin.yaml'), 'utf8'));
    expect(list[0].unreachableSince).toBe('2026-11-08');
    const again = await checkSources(paths, { online: true }, fakeFetch(200));
    expect(again.recovered).toHaveLength(3);
  });

  it('fetch puis check : commentaires, guillemets et fin de fichier conservés, seules les lignes nouvelles apparaissent', async () => {
    const paths = await tempFixture();
    const file = join(paths.corpusDir, 'sources', 'martin.yaml');
    const original = `# En-tête de traçabilité.\n\n${(await readFile(file, 'utf8'))
      .replace('  title: Entretien de candidature', '  title: "Entretien de candidature" # titre exact')
      .trimEnd()}\n\n`;
    await writeFile(file, original);

    const txt = join(paths.rootDir, 'texte.txt');
    await writeFile(txt, 'Texte de la tribune suffisamment long pour être conservé.');
    await addSource(paths, { url: 'https://exemple.fr/martin/tribune', candidates: ['martin'], kind: 'declaration_vote', title: 'Tribune', published: '2026-10', fromFile: txt, now: new Date('2026-11-08T10:00:00Z') });
    const afterFetch = await readFile(file, 'utf8');
    // Nouvel élément ajouté à la fin, mis en forme comme avant (stringify) ; le reste du texte est intact.
    expect(afterFetch).toBe(`${original.trimEnd()}\n${stringify([parse(afterFetch).at(-1)], { lineWidth: 0 }).trimEnd()}\n\n`);

    await checkSources(paths, { online: true, now: new Date('2026-11-09T00:00:00Z') }, fakeFetch(404));
    const afterCheck = await readFile(file, 'utf8');
    expect(afterCheck.split('\n').filter((l) => l !== '  unreachableSince: 2026-11-09').join('\n')).toBe(afterFetch);
    expect(parse(afterCheck).every((s: { unreachableSince?: string }) => s.unreachableSince === '2026-11-09')).toBe(true);
  });

  it('check : détecte un texte de cache modifié', async () => {
    const paths = await tempFixture();
    const hash = 'e7b60efd322103d49ec2cc0fca9fb189337a2667aa3f20d6c35fca43f8bad10b';
    await writeFile(join(paths.cacheDir, `${hash}.txt`), 'texte modifié');
    const r = await checkSources(paths);
    expect(r.mismatches.map((m) => m.id)).toEqual(['dupont-programme-2027']);
  });
});
