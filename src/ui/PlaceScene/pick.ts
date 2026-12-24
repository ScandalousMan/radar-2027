// Choix d'un point au pointeur (015, T040 et T044), en pixels de l'écran. Pur : ni DOM, ni three.js.

/** Rayon de la cible : 24 px de large au moins, même pour un point plus petit. */
export const PICK_REACH = 12;
/** Au-delà de ce déplacement, un appui est un glissement et non un clic. */
export const CLICK_SLOP = 6;

export type PickTarget<T> = {
  readonly item: T;
  readonly x: number;
  readonly y: number;
  /** Rayon dessiné ; 0 si le point n'en a pas. */
  readonly radius: number;
  /** Distance à l'œil : à l'écran, le plus proche cache les autres. */
  readonly depth: number;
};

/**
 * Le point dessiné sous le pointeur, celui de devant s'il y en a plusieurs ; sinon le plus proche à
 * `PICK_REACH` au plus. À égalité, le dernier : c'est lui qui est dessiné par-dessus.
 */
export function pickTarget<T>(targets: readonly PickTarget<T>[], at: { readonly x: number; readonly y: number }): T | null {
  let found: { item: T; inside: boolean; order: number } | null = null;
  for (const { item, x, y, radius, depth } of targets) {
    const distance = Math.hypot(x - at.x, y - at.y);
    const inside = distance <= radius;
    if (!inside && distance > PICK_REACH) continue;
    const order = inside ? depth : distance - radius;
    if (!found || (inside && !found.inside) || (inside === found.inside && order <= found.order)) found = { item, inside, order };
  }
  return found && found.item;
}
