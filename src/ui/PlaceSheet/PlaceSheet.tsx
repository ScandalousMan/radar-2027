'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { PlacePosition, PlaceSheetView, SeriesSlot } from '@/lib/results/types';

export type PlaceSheetProps = {
  sheet: PlaceSheetView;
  /** `null` : candidat non affiché, en `--color-fg-muted`. */
  slot: SeriesSlot | null;
  /** Point du candidat, en pixels dans le cadre ; `null` : aucun point dessiné, fiche en bas du cadre. */
  anchor: { x: number; y: number } | null;
  /** Sans cadre où se poser (vues sans scène) : la fiche prend sa place dans la page. */
  inline?: boolean;
  onClose: () => void;
};

const STAR = '★';
const DOT = { 1: 'bg-series-1', 2: 'bg-series-2', 3: 'bg-series-3', 4: 'bg-series-4' } as const;
/* Largeur de 18rem : dans un cadre de 640 px, la fiche tient d’un côté ou de l’autre sans couvrir son point. */
/** Écart entre la fiche et le point, puis avec le haut et le bas du cadre, en pixels. */
const GAP = 16;
const EDGE = 8;

const Diamond = ({ className = '' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 12 16" className={['h-4 w-3 shrink-0 fill-you forced-color-adjust-none', className].join(' ')}>
    <path d="M6 0l6 8-6 8-6-8z" />
  </svg>
);

/**
 * Fiche d'un candidat (015, US3) : sur chaque sujet, la position du répondant (losange), celle du
 * candidat (point rond) entre les deux pôles, et l'accord. Aucune position n'est chiffrée (FR-014) ; le
 * côté est écrit en toutes lettres pour les lecteurs d'écran. Non modale : le reste de la page reste utilisable.
 */
export function PlaceSheet({ sheet, slot, anchor, inline = false, onClose }: PlaceSheetProps) {
  const t = useTranslations('ui.place.sheet');
  const tSide = useTranslations('ui.place.side');
  const tThemes = useTranslations('ui.themeScoreList');
  const tResults = useTranslations('results');
  const format = useFormatter();
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const percent = (value: number) => format.number(value / 100, { style: 'percent', maximumFractionDigits: 0 });
  const { name } = sheet;

  useEffect(() => {
    title.current?.focus();
  }, []);

  const x = anchor?.x;
  const y = anchor?.y;
  useLayoutEffect(() => {
    const node = root.current;
    const frame = node?.offsetParent;
    if (!node || !frame || x === undefined || y === undefined) return;
    const { offsetWidth: width, offsetHeight: height } = node;
    const fit = (value: number, max: number, edge: number) => Math.max(edge, Math.min(max - edge, value));
    // À droite du point, sinon à gauche ; si aucun côté ne suffit, du côté le plus large, contre le bord.
    const right = x + GAP + width <= frame.clientWidth || x < frame.clientWidth / 2;
    node.style.setProperty('--sheet-x', `${fit(right ? x + GAP : x - GAP - width, frame.clientWidth - width, 0)}px`);
    node.style.setProperty('--sheet-y', `${fit(y - height / 3, frame.clientHeight - height, EDGE)}px`);
  }, [x, y, sheet]);

  const sideText = (position: PlacePosition, terms: PlaceSheetView['rows'][number]['terms']) => {
    if (!position) return t('unknown');
    const { side } = position;
    return side.degree === 'between' ? tSide('between') : tSide(side.degree, { term: terms[side.pole] });
  };
  /** Dessin seulement : à `p` de la demi-largeur, comme dans la scène. */
  const left = (position: NonNullable<PlacePosition>) => ({ left: `${((position.at + 1) / 2) * 100}%` });
  const dot = slot ? DOT[slot] : 'bg-fg-muted';

  const placement = inline
    ? 'relative'
    : [
        'absolute inset-x-2 bottom-2 z-10 max-h-3/5 overflow-y-auto overscroll-contain',
        anchor ? 'sm:inset-x-auto sm:top-(--sheet-y) sm:bottom-auto sm:left-(--sheet-x) sm:w-(--place-sheet-width) sm:max-h-[calc(100%-1rem)]' : 'sm:inset-x-auto sm:right-2 sm:w-(--place-sheet-width) sm:max-h-[calc(100%-1rem)]',
      ].join(' ');

  return (
    <div ref={root} role="dialog" aria-labelledby={titleId} tabIndex={-1} data-place-sheet={sheet.candidateId} className={['pointer-events-auto flex flex-col gap-3 rounded-lg border border-border bg-surface p-3 pt-0 text-sm text-fg shadow-md outline-none', placement].join(' ')}>
      <div className="sticky top-0 z-10 -mx-3 flex items-start justify-between gap-2 bg-surface pt-1 pr-1 pl-3">
        <div className="min-w-0 pt-2">
          <h3 id={titleId} ref={title} tabIndex={-1} className="text-base font-semibold break-words">
            {name}
          </h3>
          <p className="mt-1 text-fg-muted">
            {sheet.rank === null || sheet.percent === null ? t('unranked') : t('ranked', { rank: sheet.rank, percent: percent(sheet.percent) })}
            {sheet.withdrawn ? ` · ${tResults('withdrawn')}` : ''}
          </p>
        </div>
        <button type="button" aria-label={t('close')} data-place-sheet-close="" onClick={onClose} className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-md hover:bg-bg">
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current" strokeWidth={2} strokeLinecap="round">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </div>
      <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1">
        <li className="flex items-center gap-2">
          <Diamond />
          {t('you')}
        </li>
        <li className="flex min-w-0 items-center gap-2">
          <span className={['size-3 shrink-0 rounded-full forced-color-adjust-none', dot].join(' ')} />
          <span className="min-w-0 break-words">{name}</span>
        </li>
      </ul>
      <ul className="flex flex-col gap-3">
        {sheet.rows.map((row) => (
          <li key={row.key} data-sheet-row={row.key} className="flex flex-col gap-1 border-t border-border pt-2">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium">
                {row.priority ? (
                  <>
                    <span className="sr-only">{tThemes('priorityTheme', { label: row.label })}</span>
                    <span aria-hidden="true">
                      <span className="text-accent">{STAR}</span> {row.label}
                    </span>
                  </>
                ) : (
                  row.label
                )}
              </span>
              <span data-sheet-agreement="" className="text-fg-muted">
                {row.agreement === null ? t('noAgreement') : t('agreement', { percent: percent(row.agreement) })}
              </span>
            </p>
            <p className="sr-only" data-sheet-sides="">
              {t('sides', { you: sideText(row.respondent, row.terms), name, candidate: sideText(row.candidate, row.terms) })}
            </p>
            <div aria-hidden="true">
              <div className="relative mx-2 h-6">
                <span className="absolute inset-x-0 top-1/2 h-px bg-fg-muted" />
                <span className="absolute top-1/2 left-1/2 h-2 w-px -translate-y-1/2 bg-fg-muted" />
                {row.candidate ? <span data-sheet-candidate={row.candidate.at} style={left(row.candidate)} className={['absolute top-1/2 size-5 -translate-1/2 rounded-full forced-color-adjust-none', dot].join(' ')} /> : null}
                {row.respondent ? (
                  <span data-sheet-you={row.respondent.at} style={left(row.respondent)} className="absolute top-1/2 -translate-1/2">
                    <Diamond className="stroke-surface" />
                  </span>
                ) : null}
              </div>
              <p className="flex justify-between gap-3 text-xs text-fg-muted">
                <span>{row.terms.negative}</span>
                <span className="text-right">{row.terms.positive}</span>
              </p>
            </div>
            {row.candidate ? null : <p className="text-fg-muted">{t('unknownCandidate', { name })}</p>}
            {row.respondent ? null : <p className="text-fg-muted">{t('unknownRespondent')}</p>}
            {row.gapCause ? (
              <p data-sheet-gap={row.gapCause} className="border-l-2 border-accent pl-2">
                {t(`gap.${row.gapCause}`, { name })}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
