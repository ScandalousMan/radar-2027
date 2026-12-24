// Qualité du rendu (015, R10) : décision pure, prise sur les durées réelles des images.
export type Quality = {
  /** Pixels du canevas par pixel CSS, au plus. */
  readonly density: 1 | 2;
  readonly particles: boolean;
};

export const FULL_QUALITY: Quality = { density: 2, particles: true };
/** Images observées avant chaque décision. */
export const QUALITY_WINDOW = 60;
/** Au-delà de cette durée moyenne, en millisecondes, la qualité baisse (30 images par seconde). */
export const MAX_FRAME_MS = 33;

/**
 * Un cran de moins si les `QUALITY_WINDOW` images sont trop lentes en moyenne : densité 1, puis plus
 * de particules. Jamais de retour en arrière, qui ferait osciller le rendu. Sur un écran de densité 1,
 * le premier cran ne changerait rien : les deux sont franchis ensemble.
 */
export function nextQuality(quality: Quality, frameMs: readonly number[], deviceDensity: number): Quality {
  if (frameMs.length < QUALITY_WINDOW) return quality;
  const mean = frameMs.reduce((sum, ms) => sum + ms, 0) / frameMs.length;
  if (mean <= MAX_FRAME_MS) return quality;
  if (quality.density === 2 && deviceDensity > 1) return { ...quality, density: 1 };
  return { density: 1, particles: false };
}
