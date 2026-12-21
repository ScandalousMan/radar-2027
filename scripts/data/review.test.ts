// @vitest-environment node
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { resolvePaths } from './lib/cli';
import { ELEMENT_REMINDER, reviewElement, reviewPosition } from './review';
import { validate } from './validate';

async function tempFixture() {
  const dir = await mkdtemp(join(tmpdir(), 'radar-review-'));
  await cp(join(process.cwd(), 'data', 'fixtures', 'minimal'), dir, { recursive: true });
  return resolvePaths({ corpus: dir });
}

const readPositions = async (paths: Awaited<ReturnType<typeof tempFixture>>) =>
  parse(await readFile(join(paths.corpusDir, 'positions', 'dupont.yaml'), 'utf8')) as Record<string, unknown>[];

describe('data:review', () => {
  it('refuse l’auteur comme relecteur', async () => {
    const paths = await tempFixture();
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'economie-q03', by: 'adrien' })).toThrow(/ne peut pas être l'auteur/);
  });

  it('refuse un contributeur inconnu, une position déjà relue ou absente', async () => {
    const paths = await tempFixture();
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'economie-q03', by: 'inconnu' })).toThrow(/Contributeur inconnu/);
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'economie-q01', by: 'relecteur-1' })).toThrow(/déjà relue/);
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'absente', by: 'relecteur-1' })).toThrow(/introuvable/);
  });

  it('un relecteur distinct passe le brouillon en reviewed, puis une modification déclenche FR-019', async () => {
    const paths = await tempFixture();
    const r = reviewPosition(paths, { candidate: 'dupont', question: 'economie-q03', by: 'relecteur-1', date: '2026-11-10' });
    expect(r.status).toBe('reviewed');
    const entry = (await readPositions(paths)).find((p) => p.question === 'economie-q03')!;
    expect(entry).toMatchObject({ status: 'reviewed', reviewer: 'relecteur-1', reviewedAt: '2026-11-10' });
    expect(String(entry.reviewedHash)).toMatch(/^sha256:/);
    expect((await validate(paths)).violations).toEqual([]);

    const file = join(paths.corpusDir, 'positions', 'dupont.yaml');
    const raw = await readPositions(paths);
    raw.find((p) => p.question === 'economie-q03')!.value = 1;
    const { stringify } = await import('yaml');
    await writeFile(file, stringify(raw));
    expect((await validate(paths)).violations.map((v) => [v.rule, v.entity.id])).toEqual([['FR-019', 'dupont/economie-q03']]);
  });

  it('conserve commentaires, guillemets, lignes vides et fin de fichier : seuls le statut et les clés de relecture changent', async () => {
    const paths = await tempFixture();
    const file = join(paths.corpusDir, 'positions', 'dupont.yaml');
    const original = `${(await readFile(file, 'utf8'))
      .replace(/^/, '# En-tête de traçabilité.\n\n')
      .replace('- question: economie-q03', '# Source vérifiée le 2026-11-08.\n- question: economie-q03')
      .replace('  quote: Programme 2027.', '  quote: "Programme 2027."')
      .replace('  justification: Brouillon non relu.\n  status: draft', '  justification: Brouillon non relu.\n  status: draft # à relire')
      .trimEnd()}\n\n`;
    await writeFile(file, original);

    reviewPosition(paths, { candidate: 'dupont', question: 'economie-q03', by: 'relecteur-1', date: '2026-11-10' });
    const entry = (await readPositions(paths)).find((p) => p.question === 'economie-q03')!;
    expect(entry).toMatchObject({ status: 'reviewed', quote: 'Programme 2027.' });
    // Statut remplacé en place (commentaire de ligne gardé) ; clés de relecture ajoutées en fin d'élément ; rien d'autre ne bouge.
    const expected = original
      .replace('  status: draft # à relire', '  status: reviewed # à relire')
      .replace(
        '  authoredAt: 2026-11-08\n- question: sante-q01',
        `  authoredAt: 2026-11-08\n  reviewer: relecteur-1\n  reviewedAt: 2026-11-10\n  reviewedHash: ${String(entry.reviewedHash)}\n- question: sante-q01`,
      );
    expect(await readFile(file, 'utf8')).toBe(expected);
  });

  it('refuse une position dont la citation est introuvable', async () => {
    const paths = await tempFixture();
    const file = join(paths.corpusDir, 'positions', 'dupont.yaml');
    const raw = await readPositions(paths);
    raw.find((p) => p.question === 'economie-q03')!.quote = 'Citation absente du texte.';
    const { stringify } = await import('yaml');
    await writeFile(file, stringify(raw));
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'economie-q03', by: 'relecteur-1' })).toThrow(/FR-017/);
  });

  it('--contest marque contestée ; un arbitrage sans --contest la passe en reviewed', async () => {
    const paths = await tempFixture();
    expect(() => reviewPosition(paths, { candidate: 'dupont', question: 'sante-q01', by: 'relecteur-1', contest: true })).toThrow(/déjà contestée/);
    const r = reviewPosition(paths, { candidate: 'dupont', question: 'sante-q01', by: 'relecteur-1' });
    expect(r.status).toBe('reviewed');
  });
});

describe('data:review, éléments d’Exemplarité (011 T058)', () => {
  const ID = 'candidat-a-exe-005';
  async function exemplarityFixture() {
    const dir = await mkdtemp(join(tmpdir(), 'radar-review-exem-'));
    await cp(join(process.cwd(), 'data', 'fixtures', 'exemplarite'), dir, { recursive: true });
    return resolvePaths({ corpus: dir });
  }
  const quiet = () => {};

  it('affiche l’élément, ses sources et le rappel avant de relire ; brouillon → reviewed, corpus conforme', async () => {
    const paths = await exemplarityFixture();
    const file = join(paths.corpusDir, 'exemplarite', 'candidat-a.yaml');
    const before = await readFile(file, 'utf8');
    const lines: string[] = [];
    expect(reviewElement(paths, { candidate: 'candidat-a', element: ID, by: 'relecteur-1', date: '2027-01-14' }, (l) => lines.push(l)).status).toBe('reviewed');
    expect(lines[0]).toContain(`${ID} : procedure_en_cours, renvoi`);
    expect(lines).toHaveLength(4);
    expect(lines.at(-1)).toContain(ELEMENT_REMINDER);
    expect(ELEMENT_REMINDER).toMatch(/identité, stade actuel, absence d’amnistie/);
    const after = await readFile(file, 'utf8');
    const entry = (parse(after) as Record<string, unknown>[]).find((e) => e.id === ID)!;
    expect(entry).toMatchObject({ status: 'reviewed', reviewer: 'relecteur-1', reviewedAt: '2027-01-14' });
    // Commentaires conservés, aucun autre élément touché.
    expect(after.split(`- id: ${ID}`)[0]).toBe(before.split(`- id: ${ID}`)[0]);
    expect((await validate(paths)).violations).toEqual([]);
  });

  it('le rappel est affiché même si la relecture est ensuite refusée', async () => {
    const paths = await exemplarityFixture();
    const lines: string[] = [];
    expect(() => reviewElement(paths, { candidate: 'candidat-a', element: ID, by: 'adrien' }, (l) => lines.push(l))).toThrow(/ne peut pas être l'auteur/);
    expect(lines.join()).toContain(ELEMENT_REMINDER);
  });

  it('refuse : déjà relu, introuvable, contributeur inconnu, acte non attesté', async () => {
    const paths = await exemplarityFixture();
    const run = (element: string, by = 'relecteur-1') => () => reviewElement(paths, { candidate: 'candidat-a', element, by }, quiet);
    expect(run('candidat-a-exe-001')).toThrow(/déjà relu/);
    expect(run('candidat-a-exe-999')).toThrow(/introuvable/);
    expect(run(ID, 'inconnu')).toThrow(/Contributeur inconnu/);
    const file = join(paths.corpusDir, 'exemplarite', 'candidat-a.yaml');
    const list = parse(await readFile(file, 'utf8')) as { sources: unknown[] }[];
    list[4]!.sources.pop();
    const { stringify } = await import('yaml');
    await writeFile(file, stringify(list));
    expect(run(ID)).toThrow(/EXEM-ACT/);
  });
});
