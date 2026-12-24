import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { fakePlaceView } from '../CandidatePlace/fixtures';
import { fakeEngine, stubWebgl } from './fake-engine';
import { createLocator } from './locator';
import { PlaceScene, type PlaceSceneProps } from './PlaceScene';
import type { SceneModule, SceneStatus } from './types';

const view = fakePlaceView();
const shown = [
  { candidateId: 'k1', slot: 1 },
  { candidateId: 'k2', slot: 2 },
] as const;

function mount(props: Partial<PlaceSceneProps> = {}) {
  const statuses: SceneStatus[] = [];
  const onStatus = (s: SceneStatus) => void statuses.push(s);
  const ui = (more: Partial<PlaceSceneProps> = {}) => <PlaceScene view={view} shown={shown} onStatus={onStatus} {...props} {...more} />;
  return { statuses, ui, ...renderWithIntl(ui()) };
}

type Observed = { callback: IntersectionObserverCallback; options?: IntersectionObserverInit; targets: Element[]; disconnected: boolean };
function stubIntersections() {
  const observers: Observed[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private own: Observed;
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.own = { callback, options, targets: [], disconnected: false };
        observers.push(this.own);
      }
      observe(target: Element) {
        this.own.targets.push(target);
      }
      disconnect() {
        this.own.disconnected = true;
      }
    },
  );
  const report = (o: Observed, isIntersecting: boolean) => act(async () => o.callback([{ isIntersecting } as IntersectionObserverEntry], null as never));
  return { observers, report };
}

function stubMotion(matches: boolean) {
  const listeners = new Set<(e: MediaQueryListEvent) => void>();
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.add(l), removeEventListener: (_: string, l: (e: MediaQueryListEvent) => void) => listeners.delete(l) }));
  return listeners;
}

beforeEach(() => {
  stubWebgl(true);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('data-theme');
});

describe('PlaceScene', () => {
  it('sans IntersectionObserver : chargement au montage, puis scène prête et active', async () => {
    const engine = fakeEngine();
    const { statuses } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses).toEqual(['idle', 'loading', 'ready']));
    expect(engine.load).toHaveBeenCalledTimes(1);
    expect(engine.handle.setModel).toHaveBeenCalledTimes(1);
    expect(engine.handle.setActive).toHaveBeenCalledWith(true);
  });

  it('chargée une seule fois, à 400 px de l’écran ; active seulement à l’écran', async () => {
    const { observers, report } = stubIntersections();
    const engine = fakeEngine();
    const { statuses, container } = mount({ loadScene: engine.load });
    const [near] = observers;
    expect(near!.options?.rootMargin).toBe('400px');
    expect(near!.targets).toEqual([container.querySelector('[data-place-scene]')]);
    await report(near!, false);
    expect(engine.load).not.toHaveBeenCalled();
    await report(near!, true);
    await report(near!, true);
    expect(engine.load).toHaveBeenCalledTimes(1);
    expect(near!.disconnected).toBe(true);
    expect(statuses.at(-1)).toBe('ready');
    const visible = observers[1]!;
    expect(visible.targets).toEqual([container.querySelector('canvas')]);
    await report(visible, true);
    await report(visible, false);
    expect(engine.handle.setActive.mock.calls).toEqual([[true], [false]]);
  });

  it('WebGL 2 refusé : rien n’est téléchargé, rien n’est écrit en console', async () => {
    vi.restoreAllMocks();
    stubWebgl(false);
    const consoles = (['error', 'warn', 'log'] as const).map((m) => vi.spyOn(console, m));
    const engine = fakeEngine();
    const { statuses } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses.at(-1)).toBe('unavailable'));
    expect(engine.load).not.toHaveBeenCalled();
    for (const c of consoles) expect(c).not.toHaveBeenCalled();
  });

  it.each<[string, () => Promise<SceneModule>]>([
    ['module non chargé', () => Promise.reject(new Error('réseau'))],
    ['erreur à la création', async () => ({ createScene: () => { throw new Error('contexte'); } })],
  ])('%s : indisponible, sans trace', async (_, loadScene) => {
    const error = vi.spyOn(console, 'error');
    const { statuses } = mount({ loadScene });
    await waitFor(() => expect(statuses).toEqual(['idle', 'loading', 'unavailable']));
    expect(error).not.toHaveBeenCalled();
  });

  it('contexte perdu : indisponible, scène libérée, aucune reprise', async () => {
    const engine = fakeEngine();
    const { statuses } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses.at(-1)).toBe('ready'));
    act(() => engine.created[0]!.onLost());
    expect(statuses.at(-1)).toBe('unavailable');
    expect(engine.handle.dispose).toHaveBeenCalledTimes(1);
    expect(engine.load).toHaveBeenCalledTimes(1);
  });

  it('démontage pendant le chargement : aucune scène créée', async () => {
    const engine = fakeEngine();
    let arrive: (module: SceneModule) => void = () => {};
    const { unmount } = mount({ loadScene: () => new Promise((resolve) => (arrive = resolve)) });
    unmount();
    await act(async () => arrive({ createScene: engine.createScene }));
    expect(engine.createScene).not.toHaveBeenCalled();
  });

  it('démontage après le chargement : scène libérée', async () => {
    const engine = fakeEngine();
    const { statuses, unmount } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses.at(-1)).toBe('ready'));
    unmount();
    expect(engine.handle.dispose).toHaveBeenCalledTimes(1);
  });

  it('couleurs lues dans les tokens, relues au changement d’apparence', async () => {
    document.documentElement.style.setProperty('--color-you', 'ocre');
    const engine = fakeEngine();
    mount({ loadScene: engine.load });
    await waitFor(() => expect(engine.created).toHaveLength(1));
    document.documentElement.style.removeProperty('--color-you');
    document.documentElement.setAttribute('data-theme', 'dark');
    await waitFor(() => expect(engine.handle.setColors).toHaveBeenCalledTimes(1));
    expect(Object.keys(engine.created[0]!.colors)).toEqual(Object.keys(engine.handle.setColors.mock.calls[0]![0]));
  });

  it('animations réduites : transmises à la création, puis suivies en direct', async () => {
    const listeners = stubMotion(true);
    const engine = fakeEngine();
    const { unmount } = mount({ loadScene: engine.load });
    await waitFor(() => expect(engine.created).toHaveLength(1));
    expect(engine.created[0]!.reducedMotion).toBe(true);
    for (const l of listeners) l({ matches: false } as MediaQueryListEvent);
    expect(engine.handle.setReducedMotion).toHaveBeenCalledWith(false);
    unmount();
    expect(listeners.size).toBe(0);
  });

  it('candidats changés : nouvelle disposition, même scène', async () => {
    const engine = fakeEngine();
    const { statuses, ui, rerender } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses.at(-1)).toBe('ready'));
    rerender(ui({ shown: [shown[0]] }));
    expect(engine.handle.setModel).toHaveBeenCalledTimes(2);
    expect(engine.createScene).toHaveBeenCalledTimes(1);
  });

  it('boutons de rotation nommés, reliés au moteur', async () => {
    const engine = fakeEngine();
    const { statuses } = mount({ loadScene: engine.load });
    await waitFor(() => expect(statuses.at(-1)).toBe('ready'));
    const L = fr.ui.place.rotation;
    for (const name of [L.left, L.right, L.up, L.down]) await userEvent.click(screen.getByRole('button', { name }));
    expect(engine.handle.rotate.mock.calls).toEqual([['left'], ['right'], ['up'], ['down']]);
    await userEvent.click(screen.getByRole('button', { name: L.recenter }));
    expect(engine.handle.recenter).toHaveBeenCalledTimes(1);
  });

  it('au doigt, le glissement vertical reste à la page ; textes masqués aux lecteurs d’écran', () => {
    const { container } = mount({ loadScene: fakeEngine().load });
    expect(container.querySelector('canvas')).toHaveClass('touch-pan-y');
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
    expect([...container.querySelectorAll('[data-scene-name]')].map((n) => n.textContent)).toEqual(['Camille Exemple 1', 'Camille Exemple 2']);
    expect(container.querySelector('[data-scene-name]')!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('choix et survol d’un point : transmis, nom écrit au survol ; place des points annoncée à chaque image', async () => {
    const engine = fakeEngine();
    const onPick = vi.fn();
    const locator = createLocator();
    const { container } = mount({ loadScene: engine.load, onPick, locator });
    await waitFor(() => expect(engine.created).toHaveLength(1));
    const [options] = engine.created;
    const point = { candidateId: 'k5', axisKey: 't0' };
    act(() => options!.onPick(point));
    act(() => options!.onPick(null));
    expect(onPick.mock.calls).toEqual([[point], [null]]);
    act(() => options!.onHover(point));
    expect(container.querySelector('[data-scene-hover]')).toHaveTextContent('Camille Exemple 5');
    expect(container.querySelector('canvas')).toHaveClass('cursor-pointer');
    act(() => options!.onHover(null));
    expect(container.querySelector('[data-scene-hover]')).toBeNull();
    act(() => options!.onFrame(({ x, y }) => ({ x, y })));
    expect(locator.locate(point)).not.toBeNull();
    expect(locator.locate({ candidateId: 'k5', axisKey: 'absent' })).toBeNull();
  });
});
