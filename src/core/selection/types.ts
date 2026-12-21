// Types de la sélection (data-model.md § 5).
import type { BankExemplarityQuestion, BankQuestion } from '../bank';
import type { Mode } from '../types';

export type SelectedQuestion = {
  readonly question: BankQuestion;
  /** Thème au titre duquel la question a été retenue (FR-024). */
  readonly anchorThemeIndex: number;
  /** Index de présentation, à partir de 0 ; index de la réponse dans la charge (FR-026). */
  readonly position: number;
  /** Passage de remplissage (diagnostic et tests). */
  readonly pass: 1 | 2;
};

export type Selection = {
  readonly mode: Mode;
  /** Indices canoniques croissants des sujets prioritaires. */
  readonly priorityIndices: readonly number[];
  /** Quota par thème, longueur `T`, somme `N` (FR-021). */
  readonly quotas: readonly number[];
  /** Questions dans l'ordre de présentation. */
  readonly items: readonly SelectedQuestion[];
  /**
   * Bloc d'Exemplarité (011) : toutes les questions du bloc en ordre canonique, présentées après
   * `items` ; vide avant les règles 5. Jamais lu par le score (FR-014).
   */
  readonly exemplarity: readonly BankExemplarityQuestion[];
};

/** Nombre total de réponses d'un état : sélection politique, puis bloc d'Exemplarité. */
export function selectionSize(selection: Pick<Selection, 'items' | 'exemplarity'>): number {
  return selection.items.length + selection.exemplarity.length;
}
