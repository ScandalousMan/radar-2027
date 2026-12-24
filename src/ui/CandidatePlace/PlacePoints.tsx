'use client';

import { useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import type { Locator, PointRef } from '../PlaceScene';

export type PlacePoint = PointRef & {
  /** Valeur tracée : l'accord, ou les coordonnées d'une vue croisée. */
  value: string;
  /** Nom accessible : candidat, sujet, valeur en toutes lettres. */
  label: string;
};

export type PlacePointsProps = {
  /** Une ligne par candidat dans la colonne et le radar ; une seule ligne dans une vue croisée. */
  rows: readonly (readonly PlacePoint[])[];
  label: string;
  /** Point qui porte l'arrêt de tabulation ; le premier par défaut, ou s'il n'est plus dessiné. */
  current: PointRef | null;
  onCurrent: (point: PointRef) => void;
  onOpen: (point: PointRef) => void;
  locator: Locator;
};

const NONE: readonly PlacePoint[] = [];
const same = (a: PointRef, b: PointRef) => a.candidateId === b.candidateId && a.axisKey === b.axisKey;

/**
 * Points de la vue au clavier (015, R9) : de vrais boutons, invisibles, posés sur les points. Un seul arrêt
 * de tabulation ; gauche et droite dans la ligne, haut et bas d'une ligne à l'autre, Entrée ouvre la fiche.
 * Seule la ligne courante est dans la page. Le pointeur les traverse : il vise le point lui-même.
 */
export function PlacePoints({ rows, label, current, onCurrent, onOpen, locator }: PlacePointsProps) {
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const rowIndex = Math.max(0, rows.findIndex((r) => current !== null && r.some((p) => same(p, current))));
  const row = rows[rowIndex] ?? NONE;
  const column = Math.max(0, row.findIndex((p) => current !== null && same(p, current)));

  useLayoutEffect(() => {
    const place = () => {
      for (const [i, node] of [...(root.current?.children ?? [])].entries()) {
        const at = row[i] && locator.locate(row[i]);
        if (at) (node as HTMLElement).style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -50%)`;
      }
    };
    place();
    return locator.subscribe(place);
  }, [row, locator]);

  // Après une flèche seulement : le bouton d'arrivée peut venir d'apparaître.
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    root.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [current]);

  if (row.length === 0) return null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    const [down, along] = step as [number, number];
    const here = row[column]!;
    const next =
      down === 0
        ? row[(column + along + row.length) % row.length]!
        : // Le même sujet chez le candidat voisin ; à défaut, le point au même rang.
          ((r) => r && (r.find((p) => p.axisKey === here.axisKey) ?? r[Math.min(column, r.length - 1)]))(rows[rowIndex + down]);
    if (!next || same(next, here)) return;
    moved.current = true;
    onCurrent({ candidateId: next.candidateId, axisKey: next.axisKey });
  };

  return (
    // Les touches viennent des boutons ; le groupe ne fait que les recevoir.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div ref={root} role="group" aria-label={label} onKeyDown={onKeyDown} data-place-points="" className="pointer-events-none absolute inset-0 overflow-hidden">
      {row.map((p, i) => (
        <button
          key={`${p.candidateId}/${p.axisKey}`}
          type="button"
          tabIndex={i === column ? 0 : -1}
          aria-label={p.label}
          data-place-point={`${p.candidateId}/${p.axisKey}`}
          data-value={p.value}
          className="absolute top-0 left-0 size-6 rounded-full"
          onClick={() => onOpen({ candidateId: p.candidateId, axisKey: p.axisKey })}
        />
      ))}
    </div>
  );
}
