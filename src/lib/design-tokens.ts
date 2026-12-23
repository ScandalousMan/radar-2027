/**
 * Lecture du fichier de tokens (`src/ui/tokens.css`) et calcul de contraste WCAG 2.
 * Utilisé par `tokens.test.ts` et par la page Storybook « Fondations/Tokens ».
 */

export type TokenFamily =
  | 'color'
  | 'spacing'
  | 'container'
  | 'font'
  | 'font-size'
  | 'font-weight'
  | 'line-height'
  | 'radius'
  | 'shadow'
  | 'other';

export type ParsedTokens = {
  /** Valeurs déclarées dans `@theme` (apparence claire). */
  light: Record<string, string>;
  /** Redéfinitions sous `[data-theme="dark"]`. */
  dark: Record<string, string>;
};

const DECLARATION = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function extractBlock(css: string, opener: RegExp): string {
  const match = opener.exec(css);
  if (!match) return '';
  let depth = 0;
  for (let i = match.index + match[0].length - 1; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(match.index + match[0].length, i);
    }
  }
  return '';
}

function readDeclarations(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(DECLARATION)) {
    if (!name || !value || name.endsWith('-*')) continue;
    out[name] = value.trim();
  }
  return out;
}

export function parseTokens(css: string): ParsedTokens {
  const clean = stripComments(css);
  return {
    light: readDeclarations(extractBlock(clean, /@theme\s*\{/)),
    dark: readDeclarations(extractBlock(clean, /\[data-theme="dark"\]\s*\{/)),
  };
}

export function tokenFamily(name: string): TokenFamily {
  if (name.startsWith('--color-')) return 'color';
  if (name.startsWith('--spacing-')) return 'spacing';
  if (name.startsWith('--container-')) return 'container';
  if (name.startsWith('--font-weight-')) return 'font-weight';
  if (name.startsWith('--font-')) return 'font';
  if (name.startsWith('--text-') && name.includes('--line-height')) return 'line-height';
  if (name.startsWith('--text-')) return 'font-size';
  if (name.startsWith('--leading-')) return 'line-height';
  if (name.startsWith('--radius-')) return 'radius';
  if (name.startsWith('--shadow-')) return 'shadow';
  return 'other';
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) return null;
  const raw = match[1].length === 3 ? match[1].split('').map((c) => c + c).join('') : match[1];
  const n = Number.parseInt(raw, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) throw new Error(`Couleur hexadécimale attendue, reçu : ${hex}`);
  const [r, g, b] = rgb;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** Ratio de contraste WCAG 2 (1 à 21). */
export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const [light, dark] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (light + 0.05) / (dark + 0.05);
}

type Triplet = [number, number, number];
type Matrix = [Triplet, Triplet, Triplet];

export type ColorVision = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia';

/**
 * Simulation des daltonismes : Machado, Oliveira et Fernandes (2009), sévérité 1.
 * Matrices à appliquer en RVB linéaire (015, R7).
 */
const MACHADO_2009: Record<Exclude<ColorVision, 'normal'>, Matrix> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

function multiply(matrix: Matrix, [x, y, z]: Triplet): Triplet {
  const row = ([a, b, c]: Triplet) => a * x + b * y + c * z;
  return [row(matrix[0]), row(matrix[1]), row(matrix[2])];
}

/** RVB linéaire de la couleur telle que perçue, borné à [0, 1]. */
function perceivedLinearRgb(hex: string, vision: ColorVision): Triplet {
  const rgb = hexToRgb(hex);
  if (!rgb) throw new Error(`Couleur hexadécimale attendue, reçu : ${hex}`);
  const linear: Triplet = [channel(rgb[0]), channel(rgb[1]), channel(rgb[2])];
  if (vision === 'normal') return linear;
  const clamp = (c: number) => Math.min(1, Math.max(0, c));
  const [r, g, b] = multiply(MACHADO_2009[vision], linear);
  return [clamp(r), clamp(g), clamp(b)];
}

/** Conversion RVB linéaire → OKLab (Ottosson, 2020). */
function linearRgbToOklab(rgb: Triplet): Triplet {
  const [l, m, s] = multiply(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    rgb,
  );
  return multiply(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    [Math.cbrt(l), Math.cbrt(m), Math.cbrt(s)],
  );
}

/** Écart entre deux couleurs (distance OKLab × 100), en vision normale ou daltonienne simulée. */
export function colorDistance(a: string, b: string, vision: ColorVision = 'normal'): number {
  const [l1, a1, b1] = linearRgbToOklab(perceivedLinearRgb(a, vision));
  const [l2, a2, b2] = linearRgbToOklab(perceivedLinearRgb(b, vision));
  return 100 * Math.hypot(l1 - l2, a1 - a2, b1 - b2);
}
