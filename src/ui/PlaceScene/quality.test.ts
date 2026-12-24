// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { FULL_QUALITY, MAX_FRAME_MS, nextQuality, QUALITY_WINDOW } from './quality';

const frames = (ms: number, count = QUALITY_WINDOW) => Array.from({ length: count }, () => ms);

describe('nextQuality', () => {
  it('fenêtre incomplète ou images assez rapides : même objet', () => {
    expect(nextQuality(FULL_QUALITY, frames(100, QUALITY_WINDOW - 1), 2)).toBe(FULL_QUALITY);
    expect(nextQuality(FULL_QUALITY, frames(MAX_FRAME_MS), 2)).toBe(FULL_QUALITY);
  });

  it('images lentes : densité 1, puis plus de particules, puis rien', () => {
    const first = nextQuality(FULL_QUALITY, frames(40), 3);
    expect(first).toEqual({ density: 1, particles: true });
    const second = nextQuality(first, frames(40), 3);
    expect(second).toEqual({ density: 1, particles: false });
    expect(nextQuality(second, frames(40), 3)).toEqual(second);
  });

  it('écran de densité 1 : les deux crans d’un coup', () => {
    expect(nextQuality(FULL_QUALITY, frames(40), 1)).toEqual({ density: 1, particles: false });
  });

  it('juge la moyenne, pas une image isolée', () => {
    expect(nextQuality(FULL_QUALITY, [500, ...frames(16, QUALITY_WINDOW - 1)], 2)).toBe(FULL_QUALITY);
  });
});
