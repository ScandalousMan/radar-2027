'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { PlaceSelection, PlaceView } from '@/lib/results/types';
import { columnModel, columnPoint, NAME_BAND, NARROW_FRAME, placeLabels, type Label } from './layout';
import type { Project, Rotation, SceneModule, SceneStatus, Vec3 } from './types';
import { useScene } from './useScene';

export type PlaceSceneProps = {
  view: PlaceView;
  shown: PlaceSelection['shown'];
  /** Masquée : la scène garde son état, sans rien dessiner. */
  hidden?: boolean;
  onStatus: (status: SceneStatus) => void;
  loadScene?: () => Promise<SceneModule>;
};

const DOT = { 1: 'bg-series-1', 2: 'bg-series-2', 3: 'bg-series-3', 4: 'bg-series-4' } as const;
const STAR = '★';
const RINGS = [25, 50, 75];
const TEXT = 'absolute top-0 left-0 whitespace-nowrap';
/** Écart entre la colonne et un texte, en pixels. */
const GAP = 8;

/** Repère rond d'un candidat dans la scène : le losange y est réservé au répondant. */
export function SceneDot({ slot }: { slot: keyof typeof DOT }) {
  return <span aria-hidden="true" data-scene-dot={slot} className={['size-3 shrink-0 rounded-full', DOT[slot]].join(' ')} />;
}

const ARROWS: readonly [Rotation, string][] = [
  ['left', 'M10 3L5 8l5 5'],
  ['right', 'M6 3l5 5-5 5'],
  ['up', 'M3 10l5-5 5 5'],
  ['down', 'M3 6l5 5 5-5'],
];
const CONTROL = 'inline-flex min-h-touch min-w-touch items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-fg hover:bg-bg';

type Size = { width: number; height: number };
type Anchor = { required: boolean; place: (project: Project, size: Size, frameWidth: number) => { x: number; y: number } };

/**
 * Hôte de la scène (015, T017) : canevas masqué aux lecteurs d'écran, noms en HTML superposé, boutons
 * de rotation. Le tableau de la section porte la même information.
 */
export function PlaceScene({ view, shown, hidden = false, onStatus, loadScene }: PlaceSceneProps) {
  const t = useTranslations('ui.place');
  const format = useFormatter();
  const anchor = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const texts = useRef<HTMLDivElement>(null);
  const model = useMemo(() => columnModel(view, shown), [view, shown]);

  // Dans l'ordre de priorité : candidats affichés, sujets clés, autres sujets, repères de l'échelle.
  const anchors = useMemo((): readonly Anchor[] => {
    const count = view.axes.length;
    const names = model.levels.map(
      ({ y }, i): Anchor => ({
        required: true,
        // À gauche du bord de l'étage, où qu'il soit après rotation ; cadre étroit : deux par ligne, en haut.
        place: (project, { width, height }, frameWidth) => {
          if (frameWidth < NARROW_FRAME) return { x: i % 2 === 0 ? GAP / 2 : frameWidth / 2, y: GAP / 2 + (Math.floor(i / 2) * NAME_BAND) / 2 };
          const rim = model.axes.map((a) => project({ ...a.foot, y }));
          const edge = rim.reduce((left, p) => (p.x < left.x ? p : left));
          return { x: edge.x - GAP - width, y: edge.y - height / 2 };
        },
      }),
    );
    const outward = (foot: Vec3, head: Vec3, project: Project, { width, height }: Size) => {
      const center = project({ x: 0, y: 0, z: 0 });
      const low = project(foot);
      const high = project(head);
      // En bas pour un sujet à l'avant, en haut pour un sujet à l'arrière : toujours hors de la colonne.
      const front = Math.abs(low.y - center.y) >= Math.abs(high.y - center.y);
      const at = front ? low : high;
      const below = at.y >= center.y;
      return { x: at.x - width / 2 + ((at.x - center.x) / Math.max(1, Math.abs(center.x))) * (width / 2), y: below ? at.y + GAP / 2 : at.y - GAP / 2 - height };
    };
    const subject = (required: boolean) =>
      model.axes.filter((a) => a.priority === required).map(({ foot, head }): Anchor => ({ required, place: (project, size) => outward(foot, head, project, size) }));
    const scale = RINGS.map((ring): Anchor => ({ required: false, place: (project, { width, height }) => {
      const at = project(columnPoint(Math.round(count / 4), count, ring, -model.height / 2));
      return { x: at.x - width / 2, y: at.y - height };
    } }));
    return [...names, ...subject(true), ...subject(false), ...scale];
  }, [model, view.axes.length]);

  const sizes = useRef<Size[]>([]);
  useEffect(() => {
    // Les textes ont changé : leurs dimensions seront relues à la prochaine image.
    sizes.current = [];
  }, [anchors, hidden]);

  const onFrame = useCallback(
    (project: Project) => {
      const root = texts.current;
      if (!root) return;
      const nodes = [...root.children] as HTMLElement[];
      if (sizes.current.length !== nodes.length) sizes.current = nodes.map((n) => ({ width: n.offsetWidth, height: n.offsetHeight }));
      const labels = anchors.map((a, i): Label => {
        const size = sizes.current[i] ?? { width: 0, height: 0 };
        return { ...a.place(project, size, root.clientWidth), ...size, required: a.required };
      });
      placeLabels(labels, { width: root.clientWidth, height: root.clientHeight }).forEach((at, i) => {
        const node = nodes[i];
        if (!node) return;
        node.style.visibility = at ? 'visible' : 'hidden';
        if (at) node.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
      });
    },
    [anchors],
  );

  const { rotate, recenter } = useScene({ anchor, canvas, model, onFrame, onStatus, loadScene });
  const nameOf = (id: string) => view.candidates.find((c) => c.candidateId === id)!.name;

  return (
    <div ref={anchor} data-place-scene="">
      <div hidden={hidden} className="flex flex-col gap-3">
        <div className="relative h-(--place-scene-height) overflow-hidden rounded-lg border border-border bg-surface">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing" />
          <div ref={texts} aria-hidden="true" className="pointer-events-none absolute inset-0 text-xs select-none">
            {model.levels.map((l) => (
              <span key={l.candidateId} data-scene-name={l.candidateId} className={[TEXT, 'flex max-w-1/2 items-center gap-1 rounded-sm bg-surface px-1 font-semibold'].join(' ')}>
                <SceneDot slot={l.slot} />
                <span className="truncate">{nameOf(l.candidateId)}</span>
              </span>
            ))}
            {view.axes.filter((a) => a.priority).map((a) => (
              <span key={a.key} data-scene-axis={a.key} className={[TEXT, 'font-semibold'].join(' ')}>
                <span className="text-accent">{STAR}</span> {a.label}
              </span>
            ))}
            {view.axes.filter((a) => !a.priority).map((a) => (
              <span key={a.key} data-scene-axis={a.key} className={TEXT}>
                {a.label}
              </span>
            ))}
            {RINGS.map((ring) => (
              <span key={ring} className={[TEXT, 'text-fg-muted'].join(' ')}>
                {format.number(ring / 100, { style: 'percent' })}
              </span>
            ))}
          </div>
        </div>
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
      </div>
    </div>
  );
}
