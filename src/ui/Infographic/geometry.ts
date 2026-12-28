import { convertUnit } from '@/core/dataset';

/** Hauteurs du flux, en seizièmes de rem : elles suivent la taille du texte. */
export const FLOW = { row: 92, gap: 6, ribbons: 144 } as const;

export type Ribbon = { thickness: number; rowHeight: number; from: number; to: number };

/** Rubans d'un flux : épaisseurs proportionnelles aux valeurs, réunies au milieu à l'arrivée. */
export function flowGeometry(values: readonly number[]): { height: number; ribbons: Ribbon[] } {
  const total = values.reduce((a, b) => a + b, 0);
  const thickness = values.map((v) => (total > 0 ? (FLOW.ribbons * v) / total : 0));
  const rows = thickness.map((t) => Math.max(FLOW.row, t));
  const height = rows.reduce((a, b) => a + b, 0) + FLOW.gap * (values.length - 1);
  let top = 0;
  let to = (height - FLOW.ribbons) / 2;
  const ribbons = values.map((_, i) => {
    const ribbon = { thickness: thickness[i]!, rowHeight: rows[i]!, from: top + (rows[i]! - thickness[i]!) / 2, to };
    top += rows[i]! + FLOW.gap;
    to += thickness[i]!;
    return ribbon;
  });
  return { height, ribbons };
}

const MAX_PAGES = 10;

/** Ce que représente une page : 1, 2, 5, 10… unités, pour tenir en dix pages. */
export function pageStep(max: number): number {
  for (let power = 1; ; power *= 10) for (const n of [1, 2, 5]) if (max <= n * power * MAX_PAGES) return n * power;
}

export type Page = { end: number; filled: number; proposed: boolean };

/** Pages d'un parcours : part remplie de chacune (0 à 1), et celle où tombe la durée proposée. */
export function pages(current: number, proposed: number, max: number): Page[] {
  const step = pageStep(max);
  const target = Math.max(1, Math.ceil(proposed / step));
  return Array.from({ length: Math.ceil(max / step) }, (_, i) => ({
    end: (i + 1) * step,
    filled: Math.min(1, Math.max(0, current / step - i)),
    proposed: i + 1 === target,
  }));
}

/** Durée dans l'unité de l'échelle. La règle EXPL refuse les unités sans rapport. */
export function onScale(value: number, unit: string, scaleUnit: string): number {
  const placed = convertUnit(value, unit, scaleUnit);
  if (placed === null) throw new Error(`unité ${unit} sans rapport avec ${scaleUnit}`);
  return placed;
}

/** Objets à dessiner pour une valeur : des entiers, puis la part d'un dernier. */
export function objectParts(value: number, objectValue: number): number[] {
  const count = Math.max(0, value / objectValue);
  const whole = Math.floor(count + 1e-9);
  const rest = count - whole;
  return [...Array.from({ length: whole }, () => 1), ...(rest > 0.01 ? [rest] : [])];
}
