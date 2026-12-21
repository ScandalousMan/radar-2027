import { readFileSync } from 'node:fs';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { MainDataset } from '@/core';
import { norm, renderWithIntl } from '@/lib/test-utils';
import { ExemplarityRules } from './ExemplarityRules';

describe('ExemplarityRules (011, FR-022)', () => {
  it('catégories et force, sources, retrait, présomption d’innocence, exemples du cœur', () => {
    renderWithIntl(<ExemplarityRules />);
    const text = norm(document.body.textContent!);
    expect(screen.getByRole('heading', { level: 2, name: 'Exemplarité' })).toBeInTheDocument();
    expect(text).toContain('Condamnation définitive (évidence forte) :');
    expect(text).toContain('Procédure en cours (évidence faible) :');
    expect(text).toContain('présumée innocente');
    expect(text).toContain('exigence jugée très importante. Candidat A : 1 fait relève du critère');
    expect(text).toContain('Candidat B : aucun fait relevé pour ce critère');
    expect(text).toContain('aucune exigence exprimée');
    expect(text).not.toMatch(/ui\.|methodology\./);
  });

  it('la page ne l’affiche que si la version courante porte le bloc ; la v7 ne le porte pas', () => {
    expect(readFileSync('src/app/methodologie/page.tsx', 'utf8')).toContain('{main.exemplarity ? <ExemplarityRules /> : null}');
    expect((JSON.parse(readFileSync('public/data/versions/7/main.json', 'utf8')) as MainDataset).exemplarity).toBeUndefined();
  });
});
