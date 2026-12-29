// @vitest-environment node
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ExplanationsSchema } from '@/core/dataset';
import { EXPLANATIONS_FILE, explainedQuestions, readExplanationsAtBuild } from './load.server';

const E2E_FILE = 'e2e/fixtures/explanations.json';
const dir = mkdtempSync(join(tmpdir(), 'explications-'));
const write = (name: string, body: string) => {
  const file = join(dir, name);
  writeFileSync(file, body);
  return file;
};

afterEach(() => vi.unstubAllEnvs());

describe('lecture au build', () => {
  it('fichier absent, illisible ou invalide : aucune question expliquée', () => {
    for (const file of [join(dir, 'absent.json'), write('casse.json', '{ pas du json'), write('invalide.json', '{"updatedAt":"2026-12-28"}')]) {
      expect(readExplanationsAtBuild(file)).toBeNull();
      vi.stubEnv('RADAR_EXPLANATIONS_FILE', file);
      expect(explainedQuestions()).toEqual([]);
    }
  });

  it('fichier publié par défaut, remplacé par RADAR_EXPLANATIONS_FILE', () => {
    vi.stubEnv('RADAR_EXPLANATIONS_FILE', '');
    expect(readExplanationsAtBuild()).toEqual(JSON.parse(readFileSync(EXPLANATIONS_FILE, 'utf8')));
    vi.stubEnv('RADAR_EXPLANATIONS_FILE', E2E_FILE);
    expect(explainedQuestions()).toEqual(['t01-q00', 't04-q00']);
  });
});

describe('fichier des parcours (T063)', () => {
  it('suit le schéma publié et porte la grille du corpus', () => {
    const file = ExplanationsSchema.parse(JSON.parse(readFileSync(E2E_FILE, 'utf8')));
    const published = ExplanationsSchema.parse(JSON.parse(readFileSync(EXPLANATIONS_FILE, 'utf8')));
    expect(file.checklist).toEqual(published.checklist);
    expect(file.explanations.map((e) => [e.infographic !== undefined, e.situation !== undefined])).toEqual([
      [true, false],
      [false, true],
    ]);
  });
});
