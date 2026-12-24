'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { APPEARANCE_ATTRIBUTE } from '@/lib/appearance';
import type { Project, SceneColors, SceneHandle, SceneModel, SceneModule, SceneOptions, SceneStatus } from './types';

/** La scène se charge un peu avant d'arriver à l'écran (R3). */
const NEAR_MARGIN = '400px';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const loadEngine = (): Promise<SceneModule> => import('./engine');

/** WebGL 2 réellement accordé : vérifié avant de télécharger le moteur, sur un canevas jetable. */
function hasWebgl2(): boolean {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function readColors(element: Element): SceneColors {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue(`--color-${name}`).trim();
  return {
    surface: token('surface'),
    fg: token('fg'),
    fgMuted: token('fg-muted'),
    accent: token('accent'),
    you: token('you'),
    series: { 1: token('series-1'), 2: token('series-2'), 3: token('series-3'), 4: token('series-4') },
  };
}

export type UseSceneOptions = {
  /** Toujours présent dans la page, même quand la scène est masquée : c'est lui qui approche de l'écran. */
  anchor: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  model: SceneModel;
  onFrame: (project: Project) => void;
  onPick: SceneOptions['onPick'];
  onHover: SceneOptions['onHover'];
  onStatus: (status: SceneStatus) => void;
  loadScene?: () => Promise<SceneModule>;
};

/**
 * Cycle de vie de la scène (R2, R3) : `idle` → `loading` → `ready`, ou `unavailable` sans message ni
 * trace si WebGL 2 est refusé, si le module ne se charge pas, si la création échoue ou si le contexte
 * est perdu. Un seul chargement, aucune reprise.
 */
export function useScene({ anchor, canvas, model, onFrame, onPick, onHover, onStatus, loadScene = loadEngine }: UseSceneOptions) {
  const handle = useRef<SceneHandle | null>(null);
  const [status, setStatus] = useState<SceneStatus>('idle');
  // Dernières valeurs, lues par des fonctions qui vivent aussi longtemps que la scène.
  const latest = useRef({ model, onFrame, onPick, onHover, loadScene });
  useEffect(() => {
    latest.current = { model, onFrame, onPick, onHover, loadScene };
  });

  useEffect(() => {
    onStatus(status);
  }, [status, onStatus]);

  useEffect(() => {
    let gone = false;
    let started = false;
    const cleanups: (() => void)[] = [];
    const stop = () => {
      for (const cleanup of cleanups.splice(0)) cleanup();
      handle.current?.dispose();
      handle.current = null;
    };
    const fail = () => {
      stop();
      if (!gone) setStatus('unavailable');
    };

    const start = async () => {
      if (started) return;
      started = true;
      if (!hasWebgl2()) return fail();
      setStatus('loading');
      try {
        const { createScene } = await latest.current.loadScene();
        const target = canvas.current;
        if (gone || !target) return;
        const motion = typeof window.matchMedia === 'function' ? window.matchMedia(REDUCED_MOTION) : null;
        const scene = createScene(target, {
          colors: readColors(target),
          reducedMotion: motion?.matches ?? false,
          onFrame: (project) => latest.current.onFrame(project),
          onPick: (point) => latest.current.onPick(point),
          onHover: (point) => latest.current.onHover(point),
          onLost: fail,
        });
        handle.current = scene;
        scene.setModel(latest.current.model);

        const onMotion = (e: MediaQueryListEvent) => scene.setReducedMotion(e.matches);
        motion?.addEventListener('change', onMotion);
        cleanups.push(() => motion?.removeEventListener('change', onMotion));

        const appearance = new MutationObserver(() => scene.setColors(readColors(target)));
        appearance.observe(document.documentElement, { attributes: true, attributeFilter: [APPEARANCE_ATTRIBUTE] });
        cleanups.push(() => appearance.disconnect());

        if (typeof IntersectionObserver === 'function') {
          const visible = new IntersectionObserver((entries) => scene.setActive(entries.at(-1)!.isIntersecting));
          visible.observe(target);
          cleanups.push(() => visible.disconnect());
        } else scene.setActive(true);
        setStatus('ready');
      } catch {
        fail();
      }
    };

    if (typeof IntersectionObserver === 'function' && anchor.current) {
      const near = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          near.disconnect();
          void start();
        },
        { rootMargin: NEAR_MARGIN },
      );
      near.observe(anchor.current);
      cleanups.push(() => near.disconnect());
    } else void start();

    return () => {
      gone = true;
      stop();
    };
  }, [anchor, canvas]);

  useEffect(() => {
    handle.current?.setModel(model);
  }, [model]);

  const rotate = useCallback<SceneHandle['rotate']>((direction) => handle.current?.rotate(direction), []);
  const recenter = useCallback(() => handle.current?.recenter(), []);
  return { status, rotate, recenter };
}
