// Termes courts des deux pôles d'un sujet (015, FR-014, research.md R8) : contenu éditorial relu,
// séparé des chaînes d'interface. Un sujet absent du fichier utilise l'axe publié de sa version.
import type { BankTheme } from '@/core';
import terms from './pole-terms.fr.json';

export type PoleTerms = { readonly negative: string; readonly positive: string };

const TERMS: Readonly<Record<string, PoleTerms>> = terms;

export function poleTermsOf(theme: BankTheme): PoleTerms {
  return Object.hasOwn(TERMS, theme.id) ? TERMS[theme.id]! : theme.axis;
}
