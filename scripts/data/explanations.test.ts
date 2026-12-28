// @vitest-environment node
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ExplanationsSchema } from '@/core/dataset';
import { writeCached } from './lib/cache';
import { resolvePaths, type DataPaths } from './lib/cli';
import { appendYamlListItem, writeYaml } from './lib/corpus';
import { EXPLANATION_DOCUMENTS, EXPLANATION_GRID, validExplanation } from './lib/rules/testing';
import type { ExplanationEntry } from './lib/schema';
import { normalize } from './lib/text';
import { publishExplanations } from './explanations';
import { validate } from './validate';

const GRID_ONLY: ExplanationEntry[] = [];

async function tempFixture(entries: ExplanationEntry[] = [validExplanation()]): Promise<DataPaths> {
  const dir = await mkdtemp(join(tmpdir(), 'radar-explanations-'));
  await cp(join(process.cwd(), 'data', 'fixtures', 'minimal'), dir, { recursive: true });
  const paths = resolvePaths({ corpus: dir });
  writeYaml(join(paths.corpusDir, 'explications-grille.yaml'), EXPLANATION_GRID);
  for (const id of ['claude', 'relecture-partisan', 'relecture-opposant', 'relecture-exterieure']) appendYamlListItem(join(paths.corpusDir, 'contributors.yaml'), { id, github: 'exemple' });
  for (const text of Object.values(EXPLANATION_DOCUMENTS)) writeCached(paths.cacheDir, normalize(text));
  await mkdir(join(paths.corpusDir, 'explications'));
  for (const e of entries) writeYaml(join(paths.corpusDir, 'explications', `${e.question}.yaml`), e);
  return paths;
}

const published = async (paths: DataPaths) => {
  const text = await readFile(join(paths.publishedDir, 'explanations.json'), 'utf8');
  return { text, file: ExplanationsSchema.parse(JSON.parse(text)) };
};

const withoutExternal = () => {
  const e = validExplanation({ status: 'draft' });
  return { ...e, reviews: e.reviews.filter((r) => r.role !== 'exterieure') };
};

describe('data:explanations', () => {
  it('écrit le fichier, puis --check et data:validate sont verts et la date ne bouge plus', async () => {
    const paths = await tempFixture();
    expect(publishExplanations(paths, { check: true }).kind).toBe('out-of-sync');
    expect(existsSync(join(paths.publishedDir, 'explanations.json'))).toBe(false);

    expect(publishExplanations(paths, { date: '2026-12-28' })).toMatchObject({ kind: 'written', published: 1, previewed: [] });
    const { text, file } = await published(paths);
    expect(text.endsWith('}\n')).toBe(true);
    expect(file.updatedAt).toBe('2026-12-28');
    expect(file.checklist).toEqual(EXPLANATION_GRID);

    expect(publishExplanations(paths, { check: true }).kind).toBe('in-sync');
    expect((await validate(paths)).violations).toEqual([]);
    expect(publishExplanations(paths, { date: '2027-01-05' }).kind).toBe('unchanged');
    expect((await published(paths)).file.updatedAt).toBe('2026-12-28');
  });

  it('ne publie ni extrait, ni empreinte, ni auteur, ni relecture, ni grille remplie', async () => {
    const paths = await tempFixture();
    publishExplanations(paths);
    const { text, file } = await published(paths);
    expect(Object.keys(file.explanations[0]!).sort()).toEqual(['agree', 'agreed', 'checkedAt', 'debated', 'disagree', 'open', 'question', 'situation', 'skipReminder', 'sources']);
    for (const hidden of ['excerpt', 'hash', 'sha256', 'claude', 'relecture-', 'verdict', 'soit 68 %', 'pilot', 'latestAvailable']) expect(text).not.toContain(hidden);
  });

  it('corpus sans explication : la grille et une liste vide', async () => {
    const paths = await tempFixture(GRID_ONLY);
    expect(publishExplanations(paths)).toMatchObject({ kind: 'written', published: 0 });
    expect((await published(paths)).file.explanations).toEqual([]);
  });

  it('un brouillon n’est pas publié ; --preview l’accepte s’il lui manque seulement la relecture extérieure', async () => {
    const paths = await tempFixture([withoutExternal()]);
    expect(publishExplanations(paths)).toMatchObject({ published: 0 });
    expect(publishExplanations(paths, { preview: true })).toMatchObject({ kind: 'written', published: 1, previewed: ['economie-q01'] });
    // La CI reste rouge : le fichier publié ne suit plus le corpus.
    expect((await validate(paths)).violations.map((v) => v.entity.id)).toEqual(['explanations.json']);

    const early = { ...withoutExternal(), reviews: withoutExternal().reviews.slice(0, 2) };
    expect(publishExplanations(await tempFixture([early]), { preview: true })).toMatchObject({ published: 0 });
  });

  it('refuse une explication non conforme, nomme la question et n’écrit rien', async () => {
    const paths = await tempFixture([validExplanation({ reviews: withoutExternal().reviews })]);
    expect(() => publishExplanations(paths)).toThrow(/economie-q01 : relecture manquante : exterieure/);
    expect(existsSync(join(paths.publishedDir, 'explanations.json'))).toBe(false);
    expect(publishExplanations(paths, { preview: true }).published).toBe(1);

    const invalid = await tempFixture();
    const file = join(invalid.corpusDir, 'explications', 'economie-q01.yaml');
    await writeFile(file, (await readFile(file, 'utf8')).replace('pilot: true', 'pilot: true\ninconnu: 1'));
    expect(() => publishExplanations(invalid)).toThrow(/explications\/economie-q01\.yaml/);
  });

  it('question active absente des versions : acceptée ; même contenu sur l’ancienne question : refusé', async () => {
    const statement = "Un référendum doit pouvoir porter sur n'importe quel sujet qui relève de la loi, y compris ceux qui en sont exclus aujourd'hui.";
    const add = (paths: DataPaths, id: string, text: string, status: string) =>
      appendYamlListItem(join(paths.corpusDir, 'questions', 'economie.yaml'), {
        id, text, themes: ['economie'], subject: id, polarity: '+', status, author: 'adrien', reviewer: 'relecteur-1', reviewedAt: '2026-12-28',
        neutralityChecklist: { 'no-loaded-term': true, 'no-presupposition': true, 'no-person-or-party': true, 'single-claim': true, 'both-ends-defensible': true },
      });
    const run = async (question: string) => {
      const paths = await tempFixture([validExplanation({ question, statement })]);
      add(paths, 'democratie-referendum-tous-sujets', statement, 'active');
      add(paths, 'democratie-champ-referendum-inchange', 'Le référendum doit rester limité à ses sujets actuels.', 'retired');
      return publishExplanations(paths);
    };
    expect(await run('democratie-referendum-tous-sujets')).toMatchObject({ kind: 'written', published: 1 });
    await expect(run('democratie-champ-referendum-inchange')).rejects.toThrow(/democratie-champ-referendum-inchange : énoncé différent/);
  });
});
