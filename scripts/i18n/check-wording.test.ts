// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkWording } from './check-wording';

const dir = mkdtempSync(join(tmpdir(), 'wording-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function file(name: string, content: string) {
  const path = join(dir, name);
  writeFileSync(path, content, 'utf8');
  return path;
}

const clean = file('clean.json', JSON.stringify({ a: 'Choisissez un sujet.', b: { c: 'Continuer' } }));
const dirty = file('dirty.json', JSON.stringify({ a: 'Vos thèmes : 60 %', b: { c: 'La couverture' } }));

describe('check-wording', () => {
  it('aucun mot écarté : message et code 0', () => {
    expect(checkWording({ file: clean, exceptions: {}, ci: false })).toEqual({ code: 0, out: ['Aucun mot écarté dans 2 textes.'], err: [] });
  });

  it('mots trouvés : une ligne par texte et code 0', () => {
    const { code, out, err } = checkWording({ file: dirty, exceptions: {}, ci: false });
    expect(code).toBe(0);
    expect(err).toEqual([]);
    expect(out).toHaveLength(2);
    expect(out[0]).toBe('a : « Vos thèmes : 60 % » → « sujet » plutôt que « thème »');
    expect(out[1]).toMatch(/^b\.c : « La couverture » → /);
  });

  it('en CI : format ::warning::, avec « % » échappé', () => {
    const { code, out } = checkWording({ file: dirty, exceptions: {}, ci: true });
    expect(code).toBe(0);
    expect(out[0]).toBe('::warning::a : « Vos thèmes : 60 %25 » → « sujet » plutôt que « thème »');
    expect(out.every((line) => line.startsWith('::warning::'))).toBe(true);
  });

  it('exception respectée', () => {
    expect(checkWording({ file: dirty, exceptions: { a: 'raison', 'b.c': 'raison' }, ci: false }).out).toEqual(['Aucun mot écarté dans 2 textes.']);
  });

  it.each([
    ['fichier absent', join(dir, 'absent.json'), {}],
    ['fichier illisible', file('broken.json', '{'), {}],
    ['exception sans raison', dirty, { a: '' }],
    ['clé d’exception inconnue', dirty, { z: 'raison' }],
  ])('%s : message d’erreur et code 1', (_, path, exceptions) => {
    const { code, err } = checkWording({ file: path, exceptions, ci: false });
    expect(code).toBe(1);
    expect(err.length).toBeGreaterThan(0);
  });
});
