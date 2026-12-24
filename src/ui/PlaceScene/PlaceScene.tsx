'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CrossView, PlaceSelection, PlaceView } from '@/lib/results/types';
import { canRotate, LINE_BANDS, placeLabels, rowNameWidth, sceneModel, type Frame, type Label } from './layout';
import type { Locator } from './locator';
import { columnTexts, crossTexts, POINT_BOX, type SceneText } from './sceneTexts';
import type { PointRef, Project, Rotation, SceneModule, SceneStatus } from './types';
import { useScene } from './useScene';

export type PlaceSceneProps = {
  view: PlaceView;
  shown: PlaceSelection['shown'];
  /** Positions sur les sujets choisis ; `null` : la colonne. */
  cross?: CrossView | null;
  /** Bouton d'un candidat, devant sa ligne dans la vue à un sujet (FR-009). */
  rowButton?: (candidateId: string) => ReactNode;
  /** Masquée : la scène garde son état, sans rien dessiner. */
  hidden?: boolean;
  onStatus: (status: SceneStatus) => void;
  /** Point activé au pointeur ; `null` : clic ailleurs dans la scène. */
  onPick?: (point: PointRef | null) => void;
  /** Tenu à jour à chaque image : place des points dans le cadre. */
  locator?: Locator;
  /** Posé sur la scène, dans son cadre : points au clavier et fiche. */
  children?: ReactNode;
  loadScene?: () => Promise<SceneModule>;
};

const DOT = { 1: 'bg-series-1', 2: 'bg-series-2', 3: 'bg-series-3', 4: 'bg-series-4' } as const;
const STAR = '★';
/** Dans une vue croisée, le nom touche déjà son point : souligné de sa couleur, sans pastille qui ferait croire à un second point. */
const UNDERLINE = { 1: 'decoration-series-1', 2: 'decoration-series-2', 3: 'decoration-series-3', 4: 'decoration-series-4' } as const;
const ARROW = { negative: '←', positive: '→' } as const;
const TEXT = 'absolute top-0 left-0 whitespace-nowrap';
const NAME = 'flex max-w-1/2 items-center gap-1 rounded-sm bg-surface px-1';
const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;
/** Avant la première mesure du cadre ; seule la vue à un sujet en dépend. */
const DEFAULT_FRAME: Frame = { width: 640, height: 480 };

/** Repère rond d'un candidat dans la scène : le losange y est réservé au répondant. */
export function SceneDot({ slot }: { slot: keyof typeof DOT }) {
  return <span aria-hidden="true" data-scene-dot={slot} className={['size-3 shrink-0 rounded-full forced-color-adjust-none', DOT[slot]].join(' ')} />;
}

const ARROWS: readonly [Rotation, string][] = [
  ['left', 'M10 3L5 8l5 5'],
  ['right', 'M6 3l5 5-5 5'],
  ['up', 'M3 10l5-5 5 5'],
  ['down', 'M3 6l5 5 5-5'],
];
const CONTROL = 'inline-flex min-h-touch min-w-touch items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-fg hover:bg-bg';

/**
 * Hôte de la scène (015, T017 et T028) : canevas masqué aux lecteurs d'écran, textes en HTML superposé,
 * boutons de rotation quand la vue tourne. Le tableau de la section porte la même information ; seuls les
 * boutons des lignes, à un sujet, s'adressent aussi aux lecteurs d'écran.
 */
export function PlaceScene({ view, shown, cross = null, rowButton, hidden = false, onStatus, onPick, locator, children, loadScene }: PlaceSceneProps) {
  const t = useTranslations('ui.place');
  const format = useFormatter();
  const anchor = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const texts = useRef<HTMLDivElement>(null);
  const rows = useRef<HTMLOListElement>(null);
  const [frame, setFrame] = useState(DEFAULT_FRAME);
  // La colonne ne dépend pas du cadre : elle n'est pas refaite quand il change.
  const modelFrame = cross ? frame : DEFAULT_FRAME;
  const model = useMemo(() => sceneModel(view, shown, cross, modelFrame), [view, shown, cross, modelFrame]);
  const items = useMemo(() => (cross ? crossTexts(model, cross, modelFrame.width) : columnTexts(view, model)), [view, model, cross, modelFrame.width]);

  useEffect(() => {
    if (typeof ResizeObserver !== 'function' || !box.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { clientWidth: width, clientHeight: height } = entry!.target;
      if (width > 0 && height > 0) setFrame((old) => (old.width === width && old.height === height ? old : { width, height }));
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // Nom du point survolé, que la scène n'écrit pas toujours ; le contour, lui, est dessiné par le moteur.
  const [hovered, setHovered] = useState<PointRef | null>(null);
  const hoverName = useRef<HTMLSpanElement>(null);

  const sizes = useRef<{ width: number; height: number }[]>([]);
  useEffect(() => {
    // Les textes ont changé : leurs dimensions seront relues à la prochaine image.
    sizes.current = [];
  }, [items, hidden]);

  const onFrame = useCallback(
    (project: Project) => {
      const root = texts.current;
      if (!root) return;
      const nodes = [...root.children] as HTMLElement[];
      const size = { width: root.clientWidth, height: root.clientHeight };
      if (sizes.current.length !== nodes.length) sizes.current = nodes.map((n) => ({ width: n.offsetWidth, height: n.offsetHeight }));
      const labels = items.map((item, i): Label => {
        const own = sizes.current[i] ?? { width: 0, height: 0 };
        return { ...item.place(project, own, size), ...own, required: item.required };
      });
      const drawn = model.kind === 'column' ? [] : [...model.points.map((p) => p.at), model.you!];
      const obstacles = drawn.map(project).map(({ x, y }) => ({ x: x - POINT_BOX, y: y - POINT_BOX, width: 2 * POINT_BOX, height: 2 * POINT_BOX }));
      placeLabels(labels, size, obstacles).forEach((at, i) => {
        const node = nodes[i];
        if (!node) return;
        node.style.visibility = at ? 'visible' : 'hidden';
        if (at) node.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
      });
      const locate = ({ candidateId, axisKey }: PointRef) => {
        const point = model.points.find((q) => q.candidateId === candidateId && q.axisKey === axisKey);
        return point ? project(point.at) : null;
      };
      locator?.update(locate);
      const over = hovered && locate(hovered);
      if (hoverName.current && over) {
        const width = hoverName.current.offsetWidth;
        const x = Math.max(4, Math.min(size.width - width - 4, over.x - width / 2));
        hoverName.current.style.transform = `translate(${x.toFixed(1)}px, ${(over.y < 48 ? over.y + 18 : over.y - 40).toFixed(1)}px)`;
      }
      model.rows.forEach((row, i) => {
        const node = rows.current?.children[i] as HTMLElement | undefined;
        const at = project({ x: -model.radius, y: row.y, z: 0 });
        if (node) node.style.transform = `translate(${(at.x - rowNameWidth(size.width)).toFixed(1)}px, ${at.y.toFixed(1)}px) translateY(-50%)`;
      });
    },
    [items, model, locator, hovered],
  );

  const { rotate, recenter } = useScene({ anchor, canvas, model, onFrame, onPick: (point) => onPick?.(point), onHover: setHovered, onStatus, loadScene });
  const nameOf = (id: string) => view.candidates.find((c) => c.candidateId === id)!.name;
  const unknown = new Set(cross?.unknown);
  const placedAt = new Map(cross?.placed.map((c) => [c.candidateId, c.at.join(' ')]));

  const textNode = (item: SceneText) => {
    switch (item.kind) {
      case 'you':
        return (
          <span key={item.key} data-scene-you={item.at.join(' ')} className={[TEXT, 'rounded-sm bg-surface px-1 font-semibold'].join(' ')}>
            {t('legend.you')}
          </span>
        );
      case 'name':
        return (
          <span
            key={item.key}
            data-scene-name={item.candidateId}
            data-scene-at={item.at?.join(' ')}
            className={[TEXT, NAME, item.slot ? 'font-semibold' : 'text-fg-muted', item.unranked ? 'italic' : ''].join(' ')}
          >
            {item.slot && !cross ? <SceneDot slot={item.slot} /> : null}
            <span className={['truncate', item.slot && cross ? `underline decoration-2 underline-offset-2 ${UNDERLINE[item.slot]}` : ''].join(' ')}>{nameOf(item.candidateId)}</span>
          </span>
        );
      case 'axis': {
        const axis = view.axes.find((a) => a.key === item.axisKey)!;
        return (
          <span key={item.key} data-scene-axis={item.key} className={[TEXT, axis.priority ? 'font-semibold' : ''].join(' ')}>
            {axis.priority ? <span className="text-accent">{STAR}</span> : null} {axis.label}
          </span>
        );
      }
      case 'pole': {
        const subject = view.subjects.find((s) => s.key === item.subject)!;
        const term = subject.terms[item.pole];
        return (
          <span key={item.key} data-scene-pole={item.key} style={{ maxWidth: item.width }} className={['absolute top-0 left-0 w-max break-words', ALIGN[item.align]].join(' ')}>
            <span className="font-semibold">{item.arrow ? (item.pole === 'negative' ? `${ARROW.negative} ${term}` : `${term} ${ARROW.positive}`) : term}</span>
            {model.kind === 'line' ? null : (
              <span className="block whitespace-nowrap text-fg-muted">
                {subject.priority ? <span className="text-accent">{STAR}</span> : null} {subject.label}
              </span>
            )}
          </span>
        );
      }
      case 'ring':
        return (
          <span key={item.key} className={[TEXT, 'text-fg-muted'].join(' ')}>
            {format.number(item.percent / 100, { style: 'percent' })}
          </span>
        );
    }
  };

  const rotatable = canRotate(model.kind);
  // À un sujet, chaque ligne garde sa hauteur : le cadre grandit avec le nombre de candidats.
  const height = model.kind === 'line' ? { height: `max(var(--place-scene-height), calc(${model.rows.length} * var(--place-row-height) + ${LINE_BANDS}px))` } : undefined;

  return (
    <div ref={anchor} data-place-scene={model.kind}>
      <div hidden={hidden} className="flex flex-col gap-3">
        {/* Contrastes élevés : la scène garde ses couleurs, fond compris, puisque le canevas ne suit pas celles du système. */}
        <div ref={box} style={height} className="relative h-(--place-scene-height) overflow-hidden rounded-lg border border-border bg-surface text-fg forced-color-adjust-none">
          <canvas ref={canvas} aria-hidden="true" className={['absolute inset-0 size-full touch-pan-y', hovered ? 'cursor-pointer' : rotatable ? 'cursor-grab active:cursor-grabbing' : ''].join(' ')} />
          <div ref={texts} aria-hidden="true" className="pointer-events-none absolute inset-0 text-xs select-none">
            {items.map(textNode)}
          </div>
          {model.kind === 'line' ? (
            <ol ref={rows} aria-label={t('candidates.label')} className="pointer-events-none absolute inset-0 text-xs">
              {model.rows.map(({ candidateId }) => (
                <li key={candidateId} data-scene-row={candidateId} data-scene-at={placedAt.get(candidateId)} className="absolute top-0 left-0 flex items-center">
                  <div style={{ width: rowNameWidth(frame.width) }} className="pointer-events-auto shrink-0 pr-2">
                    {rowButton?.(candidateId)}
                  </div>
                  {unknown.has(candidateId) ? <span className="bg-surface px-1 whitespace-nowrap text-fg-muted italic">{t('cross.unknownRow')}</span> : null}
                </li>
              ))}
            </ol>
          ) : null}
          {hovered ? (
            <span ref={hoverName} aria-hidden="true" data-scene-hover={hovered.candidateId} className={[TEXT, 'pointer-events-none rounded-sm border border-border bg-surface px-2 py-1 text-sm font-medium shadow-sm'].join(' ')}>
              {nameOf(hovered.candidateId)}
            </span>
          ) : null}
          {children}
        </div>
        {rotatable ? (
          <div role="group" aria-label={t('rotation.label')} className="flex flex-wrap gap-2">
            {ARROWS.map(([direction, path]) => (
              <button key={direction} type="button" data-place-rotate={direction} aria-label={t(`rotation.${direction}`)} className={CONTROL} onClick={() => rotate(direction)}>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d={path} />
                </svg>
              </button>
            ))}
            <button type="button" data-place-recenter="" className={CONTROL} onClick={recenter}>
              {t('rotation.recenter')}
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
