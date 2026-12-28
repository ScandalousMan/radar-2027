// Nombres écrits dans un document français et calculs des explications (spec 018, R5).
import type { COMPUTE_OPS } from '@/core/dataset';
import { normalize, words } from './text';

/** « 1,234.5 » (anglais, sans ambiguïté), « 30 400 », « 547,5 », « 0.7 ». « 30,400 » se lit 30,4. */
const NUMBER = /(?<![\d.,])(?:\d{1,3}(?:,\d{3})+\.\d+|\d{1,3}(?: \d{3})+(?!\d)(?:[.,]\d+)?|\d+(?:[.,]\d+)?)/g;

/** Les lois écrivent les durées en lettres. « un » et « une » sont trop courants pour prouver un chiffre. */
const IN_WORDS: Readonly<Record<string, number>> = {
  deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13,
  quatorze: 14, quinze: 15, seize: 16, vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, cent: 100, mille: 1000,
};

function parseNumber(token: string): number {
  if (/^\d{1,3}(,\d{3})+\.\d+$/.test(token)) return Number(token.replaceAll(',', ''));
  return Number(token.replaceAll(' ', '').replace(',', '.'));
}

/** Vrai si le nombre est écrit dans le texte, signe ignoré (« un recul de 3,2 % » vaut −3,2). */
export function containsNumber(text: string, value: number): boolean {
  const target = Math.abs(value);
  const inDigits = [...normalize(text).matchAll(NUMBER)].some((m) => parseNumber(m[0]) === target);
  return inDigits || words(text).some((w) => IN_WORDS[w] === target);
}

/**
 * Valeur calculée à partir de ses termes : `part` (a / b, en %), `reste` (100 moins les parts
 * données), `somme`, `difference` (a − b). `null` si le nombre de termes ne convient pas.
 */
export function compute(op: (typeof COMPUTE_OPS)[number], terms: readonly number[], round: number): number | null {
  const [a, b] = terms;
  const sum = terms.reduce((x, y) => x + y, 0);
  let raw: number;
  if (op === 'somme') raw = sum;
  else if (op === 'reste') raw = 100 - sum;
  else if (a === undefined || b === undefined || terms.length !== 2) return null;
  else if (op === 'difference') raw = a - b;
  else if (b === 0) return null;
  else raw = (a / b) * 100;
  const factor = 10 ** round;
  // Le premier arrondi efface l'erreur binaire (1,005 × 100 = 100,49999…).
  return Math.round(Number((raw * factor).toPrecision(12))) / factor;
}
