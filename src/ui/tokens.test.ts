import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { type ColorVision, colorDistance, contrastRatio, parseTokens } from '@/lib/design-tokens';

const css = readFileSync(join(__dirname, 'tokens.css'), 'utf8');
const tokens = parseTokens(css);

const ILLUSTRATION_COLORS = ['--color-illus-1', '--color-illus-2', '--color-illus-3', '--color-illus-4'];
const ILLUSTRATION_SOFT = ['--color-illus-1-soft', '--color-illus-2-soft', '--color-illus-3-soft'];

/** Couples (premier plan, fond) et seuils de contracts/tokens.md. */
const PAIRS: Array<[string, string, number]> = [
  ['--color-fg', '--color-bg', 4.5],
  ['--color-fg', '--color-surface', 4.5],
  ['--color-fg-muted', '--color-bg', 4.5],
  ['--color-fg-muted', '--color-surface', 4.5],
  ['--color-accent-fg', '--color-accent', 4.5],
  ['--color-focus', '--color-bg', 3],
  ['--color-focus', '--color-surface', 3],
  ['--color-danger', '--color-bg', 4.5],
  ['--color-success', '--color-bg', 4.5],
  ['--color-fg', '--color-accent-soft', 4.5],
  // Trait d'un terme défini (016, R4), sur son fond et sur les fonds qu'il peut déborder : ≥ 3:1.
  ['--color-accent', '--color-accent-soft', 3],
  ['--color-accent', '--color-surface', 3],
  ['--color-accent', '--color-bg', 3],
  // Marqueurs de série de la comparaison (005, R9) : composants graphiques, ≥ 3:1.
  ['--color-series-1', '--color-surface', 3],
  ['--color-series-2', '--color-surface', 3],
  ['--color-series-3', '--color-surface', 3],
  ['--color-series-4', '--color-surface', 3],
  ['--color-series-1', '--color-bg', 3],
  ['--color-series-2', '--color-bg', 3],
  ['--color-series-3', '--color-bg', 3],
  ['--color-series-4', '--color-bg', 3],
  // Repère du répondant (015, R7) : composant graphique, ≥ 3:1.
  ['--color-you', '--color-surface', 3],
  ['--color-you', '--color-bg', 3],
  // Illustrations (018) : objets sur la page, sur une carte et sur les fonds clairs, ≥ 3:1 ; texte sur ces fonds, ≥ 4,5:1.
  ...ILLUSTRATION_COLORS.flatMap((object) => ['--color-bg', '--color-surface', ...ILLUSTRATION_SOFT].map((bg): [string, string, number] => [object, bg, 3])),
  ...ILLUSTRATION_SOFT.flatMap((bg) => ['--color-fg', '--color-fg-muted'].map((text): [string, string, number] => [text, bg, 4.5])),
];

/** Couleurs à distinguer deux à deux dans « Votre place parmi les candidats » (015, R7) : 21 paires. */
const DISTINCT_COLORS = [
  '--color-accent',
  '--color-fg',
  '--color-you',
  '--color-series-1',
  '--color-series-2',
  '--color-series-3',
  '--color-series-4',
];

const DISTINCT_PAIRS = DISTINCT_COLORS.flatMap((a, i) =>
  DISTINCT_COLORS.slice(i + 1).map((b): [string, string] => [a, b]),
);

/** Écart minimal (OKLab × 100) par vision (015, R7). */
const DISTANCE_THRESHOLDS: Array<[ColorVision, number]> = [
  ['normal', 15],
  ['protanopia', 8],
  ['deuteranopia', 8],
  ['tritanopia', 6],
];

const SEMANTIC_COLORS = [
  '--color-bg',
  '--color-surface',
  '--color-fg',
  '--color-fg-muted',
  '--color-border',
  '--color-accent',
  '--color-accent-fg',
  '--color-focus',
  '--color-danger',
  '--color-success',
  '--color-series-1',
  '--color-series-2',
  '--color-series-3',
  '--color-series-4',
  '--color-you',
  ...ILLUSTRATION_COLORS,
  ...ILLUSTRATION_SOFT,
];

function resolve(theme: 'light' | 'dark', name: string): string {
  const value = theme === 'dark' ? (tokens.dark[name] ?? tokens.light[name]) : tokens.light[name];
  if (!value) throw new Error(`token absent : ${name}`);
  return value;
}

describe('tokens.css', () => {
  it('déclare chaque couleur sémantique dans les deux apparences', () => {
    for (const name of SEMANTIC_COLORS) {
      expect(tokens.light[name], `${name} manquant en clair`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(tokens.dark[name], `${name} manquant en sombre`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('n’expose aucune couleur descriptive (teinte-nuance)', () => {
    for (const name of Object.keys(tokens.light).filter((n) => n.startsWith('--color-'))) {
      expect(name, `couleur descriptive interdite : ${name}`).not.toMatch(/-(\d{2,3})$/);
    }
  });

  it('retire la palette par défaut de Tailwind', () => {
    expect(css).toMatch(/--color-\*:\s*initial/);
  });

  it('fournit la cible tactile de 44 px et une pile de polices système', () => {
    expect(tokens.light['--spacing-touch']).toBe('2.75rem');
    expect(tokens.light['--font-sans']).toMatch(/system-ui/);
    expect(tokens.light['--font-sans']).not.toMatch(/url\(/);
  });

  describe.each(['light', 'dark'] as const)('contrastes WCAG en apparence %s', (theme) => {
    it.each(PAIRS)('%s sur %s ≥ %s:1', (fg, bg, threshold) => {
      const ratio = contrastRatio(resolve(theme, fg), resolve(theme, bg));
      expect(ratio, `${fg} sur ${bg} (${theme}) = ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(threshold);
    });
  });

  it('contrôle les 21 paires de couleurs à distinguer', () => {
    expect(DISTINCT_PAIRS).toHaveLength(21);
  });

  describe.each(['light', 'dark'] as const)('écarts entre couleurs en apparence %s', (theme) => {
    describe.each(DISTANCE_THRESHOLDS)('vision %s, écart ≥ %s', (vision, threshold) => {
      it.each(DISTINCT_PAIRS)('%s et %s', (a, b) => {
        const distance = colorDistance(resolve(theme, a), resolve(theme, b), vision);
        expect(distance, `${a} et ${b} (${theme}, ${vision}) = ${distance.toFixed(1)}`).toBeGreaterThanOrEqual(
          threshold,
        );
      });
    });
  });

  it('déclare les tokens de la bulle de définition (009, R9)', () => {
    const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    const value = (name: string) => new RegExp(`${name}:\\s*([^;]+);`).exec(root)?.[1]?.trim();
    expect(value('--defined-term-gutter')).toBe('1rem');
    expect(value('--defined-term-max-width')).toBe('20rem');
    expect(value('--defined-term-max-height')).toBe('min(50vh, 18rem)');
    expect(value('--defined-term-open-delay')).toBe('300ms');
    expect(value('--defined-term-close-delay')).toBe('200ms');
    expect(value('--defined-term-offset')).toMatch(/^[\d.]+rem$/);
    expect(value('--defined-term-underline-thickness')).toBe('2px');
    expect(value('--defined-term-underline-offset')).toBe('0.2em');
  });

  it('déclare les hauteurs de la section « place parmi les candidats » (015)', () => {
    const root = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(root).toMatch(/--place-scene-height:\s*[\d.]+rem;/);
    expect(root).toMatch(/--place-row-height:\s*2rem;/);
  });
});
