// Moteur factice : tests seulement. Retient les appels, sans rien dessiner.
import { vi } from 'vitest';
import type { SceneHandle, SceneModule, SceneOptions } from './types';

export function fakeEngine() {
  const handle = { setModel: vi.fn(), setColors: vi.fn(), setReducedMotion: vi.fn(), rotate: vi.fn(), recenter: vi.fn(), setActive: vi.fn(), dispose: vi.fn() } satisfies SceneHandle;
  const created: SceneOptions[] = [];
  const createScene = vi.fn<SceneModule['createScene']>((_, options) => {
    created.push(options);
    return handle;
  });
  return { handle, created, createScene, load: vi.fn(async (): Promise<SceneModule> => ({ createScene })) };
}

/** jsdom n'a pas de WebGL : accorde ou refuse le contexte demandé par la vérification préalable. */
export function stubWebgl(granted: boolean) {
  return vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => (granted ? ({ getExtension: () => null } as unknown as RenderingContext) : null) as never);
}
