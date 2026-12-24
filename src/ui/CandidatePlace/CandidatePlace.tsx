'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';
import type { CrossView, PlaceAction, PlaceRefusal, PlaceSelection, PlaceView, RadarView } from '@/lib/results/types';
import { SeriesMark } from '../ComparisonTable';
import { PlaceScene, SceneDot, type SceneModule, type SceneStatus } from '../PlaceScene';
import { PositionTable } from '../PositionTable';
import { RadarChart, RadarTable } from '../RadarChart';
import { GAP_DASH, segmentsOf, SERIES_DASH } from '../RadarChart/geometry';

export type CandidatePlaceProps = {
  view: PlaceView;
  selection: PlaceSelection;
  /** `null` : aucun candidat affiché n'a trois axes calculables, le tableau remplace le radar. */
  radar: RadarView | null;
  /** Positions sur les sujets choisis ; `null` sans sujet choisi. */
  cross: CrossView | null;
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
/** En contrastes élevés, fonds et bordures colorés disparaissent : la sélection prend les couleurs du système. */
const PRESSED = 'border-accent bg-accent-soft forced-colors:bg-[SelectedItem] forced-colors:text-[SelectedItemText] forced-colors:forced-color-adjust-none';
const UNPRESSED = 'border-border bg-surface hover:bg-bg';
/** Rangée défilante sous 640 px ; la marge intérieure laisse voir l'anneau de focus. */
const ROW = '-mx-1 flex gap-2 overflow-x-auto p-1 sm:flex-wrap sm:overflow-visible';

/** Nom d'une ligne de la vue à un sujet : la ligne entière, au moins `--place-row-height` de haut. */
const ROW_BUTTON = 'flex min-h-(--place-row-height) w-full items-center justify-end gap-1.5 rounded-sm px-1 text-right leading-3.5 hover:bg-bg aria-disabled:cursor-not-allowed';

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
 * Section « Votre place parmi les candidats » (015, US1 et US2) : accord par sujet avec un à quatre
 * candidats, en colonne ou vu du dessus, sur le radar de la 011 ; dès qu'un à trois sujets sont choisis,
 * positions entre leurs deux pôles. Tant que la scène n'est pas prête, ou si elle est impossible, le
 * radar et le tableau des positions la remplacent, sans message (R2).
 */
export function CandidatePlace({ view, selection, radar, cross, refusalOf, onSelectionChange, loadScene, className = '' }: CandidatePlaceProps) {
  const locale = useLocale();
  const t = useTranslations('ui.place');
  const tThemes = useTranslations('ui.themeScoreList');
  const tResults = useTranslations('results');
  const titleId = useId();
  const reasonId = useId();
  const fullId = useId();
  const blockedId = useId();
  const [status, setStatus] = useState<SceneStatus>('idle');
  const ready = status === 'ready';
  const column = ready && !cross && selection.overview === 'column';
  /** La scène est à l'écran : colonne ou vue croisée. */
  const scene = ready && (cross !== null || column);
  // Sujets clés d'abord, puis l'ordre des axes.
  const subjects = [...view.subjects.filter((s) => s.priority), ...view.subjects.filter((s) => !s.priority)].map((s) => {
    const action: PlaceAction = { type: 'toggleSubject', subject: s.key };
    return { ...s, action, pressed: selection.subjects.includes(s.key), refusal: refusalOf(action) };
  });
  const list = useMemo(() => new Intl.ListFormat(locale, { type: 'conjunction' }), [locale]);
  const blocked = subjects.filter((s) => s.blocked !== null);
  const chosen = selection.subjects.map((key) => view.subjects.find((s) => s.key === key)!);
  /** Nom d'un candidat dans une phrase, avec « non classé » s'il l'est (R5). */
  const mention = (id: string) => {
    const c = view.candidates.find((x) => x.candidateId === id)!;
    return c.rank === null ? t('cross.unranked', { name: c.name }) : c.name;
  };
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
      <span aria-hidden="true" className={scene ? 'text-accent' : undefined}>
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

  // À un sujet, les noms des lignes de la scène remplacent la liste des candidats (FR-009).
  const inRows = scene && cross?.subjects.length === 1;
  const candidateButton = (c: (typeof candidates)[number], className: string) => (
    <button
      type="button"
      data-place-candidate={c.candidateId}
      aria-pressed={c.slot !== undefined}
      aria-disabled={c.refusal !== null || undefined}
      aria-describedby={c.refusal !== null ? reasonId : undefined}
      className={className}
      onClick={() => {
        if (c.refusal === null) onSelectionChange(c.action);
      }}
    >
      {c.slot ? scene ? <SceneDot slot={c.slot} /> : <SeriesMark slot={c.slot} /> : inRows ? <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-fg-muted" /> : null}
      <span className={inRows ? 'line-clamp-2 min-w-0 break-words' : undefined}>{c.withdrawn ? `${c.name} · ${tResults('withdrawn')}` : c.name}</span>
    </button>
  );
  const rowButton = (id: string) => {
    const c = candidates.find((x) => x.candidateId === id)!;
    return candidateButton(c, [ROW_BUTTON, c.slot ? 'font-semibold' : 'text-fg-muted'].join(' '));
  };

  return (
    <section aria-labelledby={titleId} data-place="" className={['flex min-w-0 flex-col gap-3', className].filter(Boolean).join(' ')}>
      <h2 id={titleId} className="text-xl font-semibold">
        {t('title')}
      </h2>
      <p aria-live="polite" className="text-sm text-fg-muted">
        {cross ? t(cross.subjects.length === 1 ? 'positionReading.one' : 'positionReading.several', { subjects: list.format(chosen.map((s) => s.label)) }) : t('agreementReading')}
      </p>
      <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
        <h3 className="font-medium">{t('subjects.label')}</h3>
        <p className="text-fg-muted">{t('subjects.count', { count: selection.subjects.length })}</p>
      </div>
      <ul aria-label={t('subjects.label')} className={ROW}>
        {subjects.map((s) => (
          <li key={s.key} className="shrink-0 sm:max-w-full sm:shrink">
            <button
              type="button"
              data-place-subject={s.key}
              aria-pressed={s.pressed}
              aria-disabled={s.refusal !== null || undefined}
              aria-describedby={s.refusal === 'blocked' ? blockedId : s.refusal !== null ? fullId : undefined}
              className={[CHIP, s.pressed ? PRESSED : UNPRESSED].join(' ')}
              onClick={() => {
                if (s.refusal === null) onSelectionChange(s.action);
              }}
            >
              {s.priority ? (
                <>
                  <span className="sr-only">{tThemes('priorityTheme', { label: s.label })}</span>
                  <span aria-hidden="true">
                    <span className="text-accent forced-colors:text-current">{STAR}</span> {s.label}
                  </span>
                </>
              ) : (
                s.label
              )}
            </button>
          </li>
        ))}
      </ul>
      {subjects.some((s) => s.refusal === 'subjects-full') ? (
        <p id={fullId} className="text-sm text-fg-muted">
          {t('subjects.full')}
        </p>
      ) : null}
      {blocked.length > 0 ? (
        <p id={blockedId} className="text-sm text-fg-muted">
          {t('subjects.blocked', { subjects: list.format(blocked.map((s) => s.label)) })}
        </p>
      ) : null}
      {status === 'unavailable' ? null : (
        <div role="group" aria-label={t('view.label')} className="flex flex-wrap gap-2">
          {OVERVIEWS.map((overview) => {
            // La vue annoncée est celle affichée : le radar, tant que la scène n'est pas prête.
            const pressed = !cross && (overview === 'column') === column;
            return (
              <button
                key={overview}
                type="button"
                data-place-view={overview}
                aria-pressed={pressed}
                className={[CHIP, pressed ? PRESSED : UNPRESSED].join(' ')}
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
      {inRows ? null : (
        <ol aria-label={t('candidates.label')} className={ROW}>
          {candidates.map((c) => (
            <li key={c.candidateId} className="shrink-0 sm:max-w-full sm:shrink">
              {candidateButton(c, [CHIP, c.slot ? PRESSED : UNPRESSED].join(' '))}
            </li>
          ))}
        </ol>
      )}
      {reason === 'limit' || reason === 'last' ? (
        <p id={reasonId} className="text-sm text-fg-muted">
          {t(`candidates.${reason}`)}
        </p>
      ) : null}
      {status === 'unavailable' ? null : <PlaceScene view={view} shown={selection.shown} cross={cross} rowButton={rowButton} hidden={!scene} onStatus={setStatus} loadScene={loadScene} />}
      {cross ? (
        <>
          {scene ? (
            <ul aria-label={t('legend.label')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <li className="flex items-center gap-2">
                <svg aria-hidden="true" viewBox="0 0 12 16" className="h-4 w-3 shrink-0 fill-you">
                  <path d="M6 0l6 8-6 8-6-8z" />
                </svg>
                {t('legend.you')}
              </li>
              {cross.closest.length > 0 ? (
                <li className="flex items-center gap-2" data-place-closest="">
                  <span aria-hidden="true" className="size-4 shrink-0 rounded-full bg-fg-muted forced-color-adjust-none" />
                  {t('legend.closest', { count: cross.closest.length, names: list.format(cross.closest.map(mention)) })}
                </li>
              ) : null}
              {chosen.some((s) => s.priority) ? priorityItem : null}
              {cross.placed.some((c) => view.candidates.find((x) => x.candidateId === c.candidateId)!.rank === null) ? <li className="text-fg-muted italic">{t('legend.unranked')}</li> : null}
            </ul>
          ) : null}
          <div className="flex flex-col gap-1 text-sm" data-place-counts="">
            <p>{cross.placed.length === 0 ? t('cross.empty', { subjects: cross.subjects.length }) : t('cross.placed', { placed: cross.placed.length, total: cross.placed.length + cross.unknown.length })}</p>
            {cross.unknown.length > 0 ? <p className="text-fg-muted">{t('cross.unknown', { names: list.format(cross.unknown.map(mention)) })}</p> : null}
          </div>
          <PositionTable key={scene ? 'scene' : 'seul'} view={view} cross={cross} defaultOpen={!scene} />
        </>
      ) : column ? (
        <>
          <ul aria-label={t('legend.label')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li className="flex items-center gap-2">
              <LineSample className="stroke-you" width={2} />
              {t('legend.edge')}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-4 shrink-0 rounded-full bg-fg-muted forced-color-adjust-none" />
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
