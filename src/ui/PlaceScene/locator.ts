// Où sont les points à l'écran (015, R9) : la scène ou le radar l'annoncent à chaque image ou changement
// de taille ; les boutons invisibles et la fiche s'y placent, sans que la section soit rendue de nouveau.
import type { PointRef } from './types';

export type ScreenPoint = { readonly x: number; readonly y: number };
/** `null` : aucun point dessiné pour ce candidat sur ce sujet. */
export type Locate = (point: PointRef) => ScreenPoint | null;

export type Locator = {
  /** En pixels CSS, depuis le coin haut gauche du cadre. */
  readonly locate: Locate;
  update(next: Locate): void;
  subscribe(listener: () => void): () => void;
};

export function createLocator(): Locator {
  let current: Locate = () => null;
  const listeners = new Set<() => void>();
  return {
    locate: (point) => current(point),
    update(next) {
      current = next;
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
