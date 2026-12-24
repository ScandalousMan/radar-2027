'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import type { PlaceAction, PlaceRefusal, PlaceSelection, PlaceView, RadarView } from '@/lib/results/types';
import { SeriesMark } from '../ComparisonTable';
import { PlaceScene, SceneDot, type SceneModule, type SceneStatus } from '../PlaceScene';
import { RadarChart, RadarTable } from '../RadarChart';
import { GAP_DASH, segmentsOf, SERIES_DASH } from '../RadarChart/geometry';

export type CandidatePlaceProps = {
  view: PlaceView;
  selection: PlaceSelection;
  /** `null` : aucun candidat affiché n'a trois axes calculables, le tableau remplace le radar. */
  radar: RadarView | null;
  /** Raison du refus d'une action, état et sujets bloqués déjà liés. */
  refusalOf: (action: PlaceAction) => PlaceRefusal | null;
  onSelectionChange: (action: PlaceAction) => void;
  /** Moteur de la scène, remplacé dans les tests et les stories. */
  loadScene?: () => Promise<SceneModule>;
  className?: string;
};

const STAR = '★';
/** Sans fond ni bordure colorée : `buttonClassName` en impose un, qui l'emporterait sur celui de la sélection. */
const CHIP = 'inline-flex min-h-touch items-center gap-2 rounded-md border px-4 text-sm font-medium text-fg whitespace-nowrap transition-colors select-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60 sm:whitespace-normal';

const STROKE = { 1: 'stroke-series-1', 2: 'stroke-series-2', 3: 'stroke-series-3', 4: 'stroke-series-4' } as const;
const OVERVIEWS = ['column', 'top'] as const;

/** Échantillon de trait d'une légende. */
function LineSample({ className, width, dash, round = false }: { className: string; width: number; dash?: string; round?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 4" className="h-1 w-6 shrink-0">
      <line x1={1} y1={2} x2={27} y2={2} strokeWidth={width} strokeDasharray={dash} strokeLinecap={round ? 'round' : 'butt'} className={className} />
    </svg>
  );
}

/**
 * Section « Votre place parmi les candidats » (015, US1) : accord par sujet avec un à quatre
 * candidats, en colonne ou vu du dessus, sur le radar de la 011. Le radar est affiché tant que la
 * scène n'est pas prête, et reste seul, sans choix de vue, si elle est impossible (R2).
 */
export function CandidatePlace({ view, selection, radar, refusalOf, onSelectionChange, loadScene, className = '' }: CandidatePlaceProps) {
  const t = useTranslations('ui.place');
  const tResults = useTranslations('results');
  const titleId = useId();
  const reasonId = useId();
  const [status, setStatus] = useState<SceneStatus>('idle');
  const column = status === 'ready' && selection.overview === 'column';
  const slotOf = new Map(selection.shown.map((s) => [s.candidateId, s.slot]));
  const ranked = view.candidates.filter((c) => c.rank !== null);
  const series = ranked
    .flatMap((c) => {
      const slot = slotOf.get(c.candidateId);
      return slot ? [{ slot, name: c.name, values: c.agreements }] : [];
    })
    .sort((a, b) => a.slot - b.slot);
  const candidates = ranked.map((c) => {
    const action: PlaceAction = { type: 'toggleCandidate', candidateId: c.candidateId };
    return { ...c, action, slot: slotOf.get(c.candidateId), refusal: refusalOf(action) };
  });
  // Une seule raison à la fois : quatre affichés (`limit`) ou un seul (`last`).
  const reason = candidates.find((c) => c.refusal !== null)?.refusal;
  const hasGap = series.some((s) => segmentsOf(s.values).some((segment) => segment.gap));
  const priorityItem = (
    <li className="flex items-center gap-2">
      <span aria-hidden="true" className={column ? 'text-accent' : undefined}>
        {STAR}
      </span>
      {t('legend.priority')}
    </li>
  );
  const gapItem = hasGap ? (
    <li className="flex items-center gap-2">
      <LineSample className="stroke-fg-muted" width={1.5} dash={GAP_DASH} round />
      {t('legend.gap')}
    </li>
  ) : null;

  return (
    <section aria-labelledby={titleId} data-place="" className={['flex min-w-0 flex-col gap-3', className].filter(Boolean).join(' ')}>
      <h2 id={titleId} className="text-xl font-semibold">
        {t('title')}
      </h2>
      <p aria-live="polite" className="text-sm text-fg-muted">
        {t('agreementReading')}
      </p>
      {status === 'unavailable' ? null : (
        <div role="group" aria-label={t('view.label')} className="flex flex-wrap gap-2">
          {OVERVIEWS.map((overview) => {
            // La vue annoncée est celle affichée : le radar, tant que la scène n'est pas prête.
            const pressed = (overview === 'column') === column;
            return (
              <button
                key={overview}
                type="button"
                data-place-view={overview}
                aria-pressed={pressed}
                className={[CHIP, pressed ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:bg-bg'].join(' ')}
                onClick={() => onSelectionChange({ type: 'showOverview', overview })}
              >
                {t(`view.${overview}`)}
              </button>
            );
          })}
        </div>
      )}
      <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
        <h3 className="font-medium">{t('candidates.label')}</h3>
        <p className="text-fg-muted">{t('candidates.count', { count: selection.shown.length })}</p>
      </div>
      {/* Rangée défilante sous 640 px ; la marge intérieure laisse voir l'anneau de focus. */}
      <ol aria-label={t('candidates.label')} className="-mx-1 flex gap-2 overflow-x-auto p-1 sm:flex-wrap sm:overflow-visible">
        {candidates.map((c) => (
          <li key={c.candidateId} className="shrink-0 sm:max-w-full sm:shrink">
            <button
              type="button"
              data-place-candidate={c.candidateId}
              aria-pressed={c.slot !== undefined}
              aria-disabled={c.refusal !== null || undefined}
              aria-describedby={c.refusal !== null ? reasonId : undefined}
              className={[CHIP, c.slot ? 'border-accent bg-accent-soft' : 'border-border bg-surface hover:bg-bg'].join(' ')}
              onClick={() => {
                if (c.refusal === null) onSelectionChange(c.action);
              }}
            >
              {c.slot ? column ? <SceneDot slot={c.slot} /> : <SeriesMark slot={c.slot} /> : null}
              <span>{c.withdrawn ? `${c.name} · ${tResults('withdrawn')}` : c.name}</span>
            </button>
          </li>
        ))}
      </ol>
      {reason === 'limit' || reason === 'last' ? (
        <p id={reasonId} className="text-sm text-fg-muted">
          {t(`candidates.${reason}`)}
        </p>
      ) : null}
      {status === 'unavailable' ? null : <PlaceScene view={view} shown={selection.shown} hidden={!column} onStatus={setStatus} loadScene={loadScene} />}
      {column ? (
        <>
          <ul aria-label={t('legend.label')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li className="flex items-center gap-2">
              <LineSample className="stroke-you" width={2} />
              {t('legend.edge')}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-4 shrink-0 rounded-full bg-fg-muted" />
              {t('legend.best')}
            </li>
            {priorityItem}
            {gapItem}
            <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{t('legend.pattern')}</span>
              {series.map((s) => (
                <span key={s.slot} className="flex items-center gap-2">
                  <LineSample className={STROKE[s.slot]} width={3} dash={SERIES_DASH[s.slot]} />
                  {s.name}
                </span>
              ))}
            </li>
          </ul>
          <RadarTable axes={view.axes} series={series} />
        </>
      ) : radar ? (
        <>
          <RadarChart axes={radar.axes} series={radar.series} withTable />
          <ul aria-label={t('legend.label')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {priorityItem}
            {gapItem}
          </ul>
        </>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-sm">{t('noRadar')}</p>
          <RadarTable axes={view.axes} series={series} defaultOpen />
        </div>
      )}
    </section>
  );
}
