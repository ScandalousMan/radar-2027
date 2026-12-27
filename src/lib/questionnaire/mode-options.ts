// Options de l'écran du mode (016, R5) : nombre de questions et nombre de candidats classés pour une
// personne qui répond à tout, avec les sujets qu'elle vient de choisir. Le rapport de couverture
// emploie la même fonction du cœur : les deux nombres sont comparables (SC-005).
import { rankedCandidates, type Selection } from '@/core/selection';
import type { BankVersion } from '@/core/bank';
import type { Mode } from '@/core/types';

/** Forme attendue par `ModeChoice`, redite ici : ce dossier n'importe pas `@/ui`. */
export type ModeCounts = { mode: Mode; questionCount: number; rankedCount: number; candidateCount: number };

/** Le mode court d'abord, comme sur l'écran. */
export function modeOptions(bank: BankVersion, selections: { readonly short: Selection; readonly full: Selection }): ModeCounts[] {
  return (['short', 'full'] as const).map((mode) => ({
    mode,
    questionCount: selections[mode].items.length,
    rankedCount: rankedCandidates(bank, selections[mode]).length,
    candidateCount: bank.candidates.length,
  }));
}
