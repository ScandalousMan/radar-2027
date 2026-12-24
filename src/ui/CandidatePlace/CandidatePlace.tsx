'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import type { PlaceAction, PlaceRefusal, PlaceSelection, PlaceView, RadarView } from '@/lib/results/types';
import { SeriesMark } from '../ComparisonTable';
import { RadarChart, RadarTable } from '../RadarChart';
import { segmentsOf } from '../RadarChart/geometry';

export type CandidatePlaceProps = {
  view: PlaceView;
  selection: PlaceSelection;
  /** `null` : aucun candidat affiché n'a trois axes calculables, le tableau remplace le radar. */
  radar: RadarView | null;
  /** Raison du refus d'une action, état et sujets bloqués déjà liés. */
  refusalOf: (action: PlaceAction) => PlaceRefusal | null;
  onSelectionChange: (action: PlaceAction) => void;
  className?: string;
};

const STAR = '★';
/** Sans fond ni bordure colorée : `buttonClassName` en impose un, qui l'emporterait sur celui de la sélection. */
const CHIP = 'inline-flex min-h-touch items-center gap-2 rounded-md border px-4 text-sm font-medium text-fg whitespace-nowrap transition-colors select-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60 sm:whitespace-normal';

/**
 * Section « Votre place parmi les candidats » (015, US1) : accord par sujet avec un à quatre
 * candidats, sur le radar de la 011. Tant que la colonne n'existe pas (T018), il n'y a qu'une vue,
 * donc pas de choix de vue.
 */
export function CandidatePlace({ view, selection, radar, refusalOf, onSelectionChange, className = '' }: CandidatePlaceProps) {
  const t = useTranslations('ui.place');
  const tResults = useTranslations('results');
  const titleId = useId();
  const reasonId = useId();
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

  return (
    <section aria-labelledby={titleId} data-place="" className={['flex min-w-0 flex-col gap-3', className].filter(Boolean).join(' ')}>
      <h2 id={titleId} className="text-xl font-semibold">
        {t('title')}
      </h2>
      <p aria-live="polite" className="text-sm text-fg-muted">
        {t('agreementReading')}
      </p>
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
              {c.slot ? <SeriesMark slot={c.slot} /> : null}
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
      {radar ? (
        <>
          <RadarChart axes={radar.axes} series={radar.series} withTable />
          <ul aria-label={t('legend.label')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <li className="flex items-center gap-2">
              <span aria-hidden="true">{STAR}</span>
              {t('legend.priority')}
            </li>
            {hasGap ? (
              <li className="flex items-center gap-2">
                <svg aria-hidden="true" viewBox="0 0 28 4" className="h-1 w-6 shrink-0">
                  <line x1={1} y1={2} x2={27} y2={2} strokeWidth={1.5} strokeDasharray="1 4" strokeLinecap="round" className="stroke-fg-muted" />
                </svg>
                {t('legend.gap')}
              </li>
            ) : null}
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
