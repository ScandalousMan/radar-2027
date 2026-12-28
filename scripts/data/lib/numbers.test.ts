// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { compute, containsNumber } from './numbers';

describe('containsNumber', () => {
  it.each<[number, string]>([
    [547.5, 'La production atteint 547,5 TWh en 2025.'],
    [30400, 'soit 30 400 logements'],
    [30400, 'soit 30\u202f400 logements'],
    [0.7, '0,7 % du revenu national brut'],
    [0.7, '0,7\u00a0%'],
    [1234567.5, '1 234 567,5 euros'],
    [1234.5, '1,234.5 million'],
    [68, 'le nucléaire (68%) domine'],
    [3.2, 'un recul de -3,2 %'],
    [-3.2, 'un recul de 3,2 %'],
    [2025, 'En 2025 547,5 TWh'],
    [5, 'résider en France depuis cinq ans'],
    [10, 'Dix années de résidence'],
  ])('%d est dans « %s »', (n, text) => expect(containsNumber(text, n)).toBe(true));

  it.each<[number, string]>([
    [400, 'soit 30 400 logements'],
    [30, 'soit 30 400 logements'],
    [547, '547,5 TWh'],
    [7, '0,7 %'],
    [68, 'aucun chiffre ici'],
    [5, 'cinquante ans'],
    [1, 'une année de résidence'],
  ])('%d n’est pas dans « %s »', (n, text) => expect(containsNumber(text, n)).toBe(false));
});

describe('compute', () => {
  it('refait chaque opération et arrondit', () => {
    expect(compute('part', [373, 547.5], 0)).toBe(68);
    expect(compute('reste', [68, 27], 0)).toBe(5);
    expect(compute('somme', [1.25, 2.5], 1)).toBe(3.8);
    expect(compute('difference', [43, 4], 0)).toBe(39);
  });
  it('refuse un nombre de termes faux ou une division par zéro', () => {
    expect(compute('part', [1], 0)).toBeNull();
    expect(compute('part', [1, 0], 0)).toBeNull();
    expect(compute('difference', [1, 2, 3], 0)).toBeNull();
  });
});
