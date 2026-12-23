// @vitest-environment node
// Termes de pôle (015, annexe A) : forme, longueur et couverture de toutes les versions publiées.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, type MainDataset } from '@/core';
import terms from './pole-terms.fr.json';
import { poleTermsOf } from './pole-terms';

const ROOT = path.join(process.cwd(), 'public/data/versions');
const versions = readdirSync(ROOT).filter((v) => /^\d+$/.test(v));
const registry = JSON.parse(readFileSync(path.join(process.cwd(), 'public/data/versions.json'), 'utf8')) as { current: number };

describe('termes de pôle', () => {
  it.each(Object.entries(terms))('%s : deux termes non vides, différents, de 45 caractères au plus', (_, { negative, positive }) => {
    for (const term of [negative, positive]) {
      expect(term.trim()).toBe(term);
      expect(term.length).toBeGreaterThan(0);
      expect(term.length).toBeLessThanOrEqual(45);
    }
    expect(negative).not.toBe(positive);
  });

  it('toutes les versions publiées sont contrôlées', () => {
    expect(versions).toHaveLength(registry.current);
  });

  it.each(versions)('v%s : chaque sujet a ses termes, sans repli', (version) => {
    const bank = bankFromDataset(JSON.parse(readFileSync(path.join(ROOT, version, 'main.json'), 'utf8')) as MainDataset);
    expect(bank.themes.filter((t) => !Object.hasOwn(terms, t.id)).map((t) => t.id)).toEqual([]);
    for (const theme of bank.themes) expect(poleTermsOf(theme)).toEqual(terms[theme.id as keyof typeof terms]);
  });

  it('un sujet absent du fichier utilise l’axe publié', () => {
    const axis = { negative: 'pôle un', positive: 'pôle deux' };
    expect(poleTermsOf({ id: 'inconnu', label: 'Inconnu', index: 0, axis })).toEqual(axis);
    expect(poleTermsOf({ id: 'toString', label: 'Piège', index: 0, axis })).toEqual(axis);
  });
});
