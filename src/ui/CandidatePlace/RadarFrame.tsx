'use client';

import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import type { PlaceSelection } from '@/lib/results/types';
import { pickTarget, type Locator, type PointRef } from '../PlaceScene';

export type RadarFrameProps = {
  shown: PlaceSelection['shown'];
  locator: Locator;
  /** Point le plus proche du clic, à 12 px au plus ; `null` : clic ailleurs sur le radar. */
  onPick: (point: PointRef | null) => void;
  /** Le radar, dont le dessin est figé (SC-002). */
  radar: ReactNode;
  /** Posé sur le dessin : points au clavier et fiche. */
  children: ReactNode;
};

const visible = (node: Element) => node.getClientRects().length > 0;
const drawing = (root: Element) => [...root.querySelectorAll('svg[data-radar]')].find(visible);

/**
 * Cadre de la vue du dessus (015, T044) : lit la place des points dans le radar visible, sans rien y
 * ajouter. L'emplacement donne le candidat. Sur petit écran, le cadre couvre aussi la liste des sujets,
 * placée sous le dessin : la fiche s'y pose en laissant voir le radar.
 */
export function RadarFrame({ shown, locator, onPick, radar, children }: RadarFrameProps) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = root.current!;
    const measure = () => {
      const svg = drawing(box);
      if (!svg || !layer.current) return;
      const outer = box.getBoundingClientRect();
      const own = svg.getBoundingClientRect();
      const list = [...box.querySelectorAll('figure > ol')].find(visible);
      const bottom = list ? list.getBoundingClientRect().bottom : own.bottom;
      Object.assign(layer.current.style, { left: `${own.left - outer.left}px`, top: `${own.top - outer.top}px`, width: `${own.width}px`, height: `${bottom - own.top}px` });
      locator.update(({ candidateId, axisKey }) => {
        const slot = shown.find((s) => s.candidateId === candidateId)?.slot;
        const point = slot && svg.querySelector(`[data-point="${slot}/${axisKey}"]`);
        if (!point) return null;
        const at = point.getBoundingClientRect();
        const from = svg.getBoundingClientRect();
        return { x: at.left + at.width / 2 - from.left, y: at.top + at.height / 2 - from.top };
      });
    };
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [shown, locator, radar]);

  const onClick = (e: MouseEvent) => {
    const svg = (e.target as Element).closest('svg[data-radar]');
    if (!svg) return;
    const targets = [...svg.querySelectorAll('[data-point]')].flatMap((node) => {
      const [slot, axisKey] = node.getAttribute('data-point')!.split('/') as [string, string];
      const candidateId = shown.find((s) => String(s.slot) === slot)?.candidateId;
      if (candidateId === undefined) return [];
      const at = node.getBoundingClientRect();
      return [{ item: { candidateId, axisKey }, x: at.left + at.width / 2, y: at.top + at.height / 2, radius: 0, depth: 0 }];
    });
    onPick(pickTarget(targets, { x: e.clientX, y: e.clientY }));
  };

  return (
    // Au clavier, les mêmes points sont de vrais boutons, dans `children`.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div ref={root} onClick={onClick} className="relative [&_[data-point]]:cursor-pointer">
      {radar}
      <div ref={layer} data-place-frame="" className="pointer-events-none absolute">
        {children}
      </div>
    </div>
  );
}
