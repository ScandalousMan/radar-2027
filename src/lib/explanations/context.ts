'use client';

// Questions expliquées et chargement du contenu (018), séparés du fournisseur comme pour le
// glossaire : les composants de `src/ui` les lisent sans dépendre du réseau.
import { createContext, useContext } from 'react';
import type { Explanations } from '@/core/dataset';

export type ExplanationsData = {
  readonly questions: ReadonlySet<string>;
  readonly load: () => Promise<Explanations>;
};

export const ExplanationsContext = createContext<ExplanationsData | null>(null);

/** Données du contexte, `null` hors d'un fournisseur : aucune question n'est alors expliquée. */
export function useExplanations(): ExplanationsData | null {
  return useContext(ExplanationsContext);
}
