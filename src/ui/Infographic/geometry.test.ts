import { describe, expect, it } from 'vitest';
import { FLOW, flowGeometry, objectParts, onScale, pages, pageStep } from './geometry';

describe('flowGeometry', () => {
  it('épaisseurs proportionnelles aux valeurs, réunies sans vide à l’arrivée', () => {
    const { ribbons, height } = flowGeometry([60, 30, 10]);
    const [a, b, c] = ribbons.map((r) => r.thickness) as [number, number, number];
    expect(a / b).toBeCloseTo(2);
    expect(b / c).toBeCloseTo(3);
    expect(a + b + c).toBeCloseTo(FLOW.ribbons);
    expect(ribbons[1]!.to).toBeCloseTo(ribbons[0]!.to + a);
    expect(ribbons[2]!.to + c).toBeCloseTo((height + FLOW.ribbons) / 2);
  });
  it('chaque ruban reste dans la ligne de son origine', () => {
    for (const values of [[1], [98, 2], [40, 30, 20, 10]]) for (const r of flowGeometry(values).ribbons) expect(r.thickness).toBeLessThanOrEqual(r.rowHeight);
  });
  it('valeurs nulles : aucun ruban, aucune division par zéro', () => expect(flowGeometry([0, 0]).ribbons.map((r) => r.thickness)).toEqual([0, 0]));
});

describe('pages', () => {
  it('dix pages au plus, par pas de 1, 2 ou 5', () => {
    expect([1, 10, 12, 43, 67, 120].map(pageStep)).toEqual([1, 1, 2, 5, 10, 20]);
    expect(pages(0, 1, 43)).toHaveLength(9);
  });
  it('remplissage jusqu’à la durée actuelle, durée proposée sur une seule page', () => {
    expect(pages(0.25, 5, 10).map((p) => p.filled)).toEqual([0.25, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect(pages(5, 5, 10).filter((p) => p.filled === 1)).toHaveLength(5);
    expect(pages(5, 5, 10).filter((p) => p.proposed).map((p) => p.end)).toEqual([5]);
  });
  it('une durée se place dans l’unité de l’échelle, ou pas du tout', () => {
    expect(onScale(3, 'mois', 'ans')).toBe(0.25);
    expect(() => onScale(3, '€', 'ans')).toThrow();
  });
});

describe('objectParts', () => {
  it('objets entiers, puis la part du dernier', () => {
    expect(objectParts(4, 4)).toEqual([1]);
    const parts = objectParts(42, 4);
    expect(parts).toHaveLength(11);
    expect(parts.at(-1)).toBeCloseTo(0.5);
    expect(objectParts(0, 4)).toEqual([]);
    expect(objectParts(0.3, 0.1)).toEqual([1, 1, 1]);
  });
});
