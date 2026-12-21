'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';
import { SeriesMark, type SeriesSlot } from '../ComparisonTable';
import { extremesOf, pointAt, segmentsOf, type Point } from './geometry';

export type RadarAxis = { key: string; label: string; priority: boolean };
export type RadarSeries = { slot: SeriesSlot; name: string; values: readonly (number | null)[] };

export type RadarChartProps = {
  /** Au moins 3 axes ; en dessous, la vue affiche les barres (FR-020). */
  axes: readonly RadarAxis[];
  /** De 1 à 4 séries, valeurs de 0 à 100 alignées sur `axes`. */
  series: readonly RadarSeries[];
  /** Tableau des valeurs repliable, quand la page n'affiche pas déjà ces valeurs sous le radar. */
  withTable?: boolean;
  className?: string;
};

const STROKE = { 1: 'stroke-series-1', 2: 'stroke-series-2', 3: 'stroke-series-3', 4: 'stroke-series-4' } as const;
const FILL = { 1: 'fill-series-1', 2: 'fill-series-2', 3: 'fill-series-3', 4: 'fill-series-4' } as const;
/** Motif de trait par emplacement : les séries se distinguent sans la couleur (FR-018). */
const DASH = { 1: undefined, 2: '8 4', 3: '3 3', 4: '10 3 2 3' } as const;
const RINGS = [25, 50, 75, 100];

/** Large : noms des thèmes autour du radar. Étroit : numéros, repris dans une légende (320 px). */
const LAYOUTS = {
  wide: { width: 640, height: 410, radius: 165, gap: 16, visibility: 'hidden sm:block' },
  compact: { width: 320, height: 320, radius: 130, gap: 16, visibility: 'sm:hidden' },
} as const;

function Marker({ slot, at }: { slot: SeriesSlot; at: Point }) {
  const { x, y } = at;
  const className = [FILL[slot], 'stroke-surface'].join(' ');
  if (slot === 1) return <circle cx={x} cy={y} r={5} strokeWidth={1.5} className={className} />;
  const d = slot === 2 ? `M${x} ${y - 6}l5.5 10h-11z` : slot === 3 ? `M${x - 4.5} ${y - 4.5}h9v9h-9z` : `M${x} ${y - 6.5}l6 6.5l-6 6.5l-6 -6.5z`;
  return <path d={d} strokeWidth={1.5} className={className} />;
}

/**
 * Radar de proximité par thème (011, FR-017 à FR-020). Les valeurs reçues sont tracées telles
 * quelles ; un thème sans donnée n'a pas de point ; le trait qui l'enjambe est fin et pointillé, ou omis.
 * Résumé écrit et tableau (ici ou dans la page) portent la même information que le dessin.
 */
export function RadarChart({ axes, series, withTable = false, className = '' }: RadarChartProps) {
  const t = useTranslations('ui.radarChart');
  const tThemes = useTranslations('ui.themeScoreList');
  const format = useFormatter();
  const summaryId = useId();
  const n = axes.length;
  const percent = (value: number) => format.number(value / 100, { style: 'percent', maximumFractionDigits: 0 });
  const nameOf = (axis: RadarAxis) => (axis.key === 'others' ? tThemes('others') : axis.label);
  const list = (indices: readonly number[]) => format.list(indices.map((i) => nameOf(axes[i]!)));
  const isMissing = (i: number) => series.every((s) => s.values[i] === null);
  const hasGap = series.some((s) => segmentsOf(s.values).some((segment) => segment.gap));

  const draw = (kind: keyof typeof LAYOUTS) => {
    const { width, height, radius, gap, visibility } = LAYOUTS[kind];
    const center = { x: width / 2, y: height / 2 };
    const at = (i: number, value: number) => pointAt(i, n, value, radius, center);
    return (
      <svg role="img" aria-labelledby={summaryId} viewBox={`0 0 ${width} ${height}`} data-radar={kind} className={['h-auto w-full', visibility].join(' ')}>
        {RINGS.map((ring) => (
          <polygon key={ring} points={axes.map((_, i) => Object.values(at(i, ring)).join(',')).join(' ')} className="fill-none stroke-border" />
        ))}
        {axes.map((axis, i) => {
          const end = at(i, 100);
          return <line key={axis.key} x1={center.x} y1={center.y} x2={end.x} y2={end.y} className={axis.priority ? 'stroke-fg-muted' : 'stroke-border'} />;
        })}
        {RINGS.slice(0, -1).map((ring) => (
          <text key={ring} x={center.x + 4} y={center.y - (ring / 100) * radius - 3} className="fill-fg-muted text-xs">
            {percent(ring)}
          </text>
        ))}
        {series.map((s) => {
          const segments = segmentsOf(s.values);
          return (
            <g key={s.slot} data-series={s.slot}>
              {series.length === 1 && !s.values.includes(null) ? <polygon points={s.values.map((v, i) => Object.values(at(i, v!)).join(',')).join(' ')} fillOpacity={0.15} className={FILL[s.slot]} /> : null}
              {segments.map(({ from, to, gap: isGap }) => {
                const a = at(from, s.values[from]!);
                const b = at(to, s.values[to]!);
                return <line key={from} x1={a.x} y1={a.y} x2={b.x} y2={b.y} data-gap={isGap} strokeWidth={isGap ? 1 : 2} strokeDasharray={isGap ? '1 4' : DASH[s.slot]} strokeLinecap={isGap ? 'round' : 'butt'} className={STROKE[s.slot]} />;
              })}
            </g>
          );
        })}
        {series.map((s) =>
          s.values.map((value, i) =>
            value === null ? null : (
              <g key={`${s.slot}-${axes[i]!.key}`} data-point={`${s.slot}/${axes[i]!.key}`} data-value={value}>
                <title>{t('point', { name: s.name, theme: nameOf(axes[i]!), percent: percent(value) })}</title>
                <circle cx={at(i, value).x} cy={at(i, value).y} r={12} className="fill-transparent" />
                <Marker slot={s.slot} at={at(i, value)} />
              </g>
            ),
          ),
        )}
        {axes.map((axis, i) => {
          const raw = pointAt(i, n, 100, radius + gap, center);
          const dx = raw.x - center.x;
          const anchor = kind === 'compact' || Math.abs(dx) < 12 ? 'middle' : dx > 0 ? 'start' : 'end';
          const weight = axis.priority ? 'font-semibold' : '';
          return (
            <text key={axis.key} x={raw.x} y={raw.y} textAnchor={anchor} dominantBaseline="middle" className={['text-sm', isMissing(i) ? 'fill-fg-muted' : 'fill-fg', weight].join(' ')}>
              {kind === 'compact' ? i + 1 : axis.priority ? `★ ${nameOf(axis)}` : nameOf(axis)}
              {kind === 'wide' && isMissing(i) ? (
                <tspan x={raw.x} dy="1.2em" className="text-xs">
                  {t('missingAxis')}
                </tspan>
              ) : null}
            </text>
          );
        })}
      </svg>
    );
  };

  return (
    <figure className={['flex flex-col gap-3 rounded-lg border border-border bg-surface p-4', className].filter(Boolean).join(' ')}>
      {series.length > 1 ? (
        <ul aria-label={t('legend')} className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {series.map((s) => (
            <li key={s.slot} className="flex min-w-0 items-center gap-2 break-words">
              <svg aria-hidden="true" viewBox="0 0 28 4" className="h-1 w-6 shrink-0">
                <line x1={0} y1={2} x2={28} y2={2} strokeWidth={3} strokeDasharray={DASH[s.slot]} className={STROKE[s.slot]} />
              </svg>
              <SeriesMark slot={s.slot} />
              <span>{s.name}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {draw('wide')}
      {draw('compact')}
      <ol aria-label={t('axes')} className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs sm:hidden">
        {axes.map((axis, i) => (
          <li key={axis.key} className={['flex min-w-0 gap-1.5', axis.priority ? 'font-semibold' : ''].join(' ')}>
            <span className="tabular-nums">{i + 1}</span>
            <span className="min-w-0 break-words">
              {axis.priority ? `${nameOf(axis)} ★` : nameOf(axis)}
              {isMissing(i) ? <span className="block text-xs font-normal text-fg-muted">{t('missingAxis')}</span> : null}
            </span>
          </li>
        ))}
      </ol>
      <figcaption id={summaryId} className="flex flex-col gap-1.5 text-sm">
        {series.map((s) => {
          const e = extremesOf(s.values);
          return (
            <span key={s.slot} data-summary={s.slot}>
              {e.max === null || e.min === null
                ? t('summaryNone', { name: s.name })
                : e.max === e.min
                  ? t('summaryFlat', { name: s.name, percent: percent(e.max) })
                  : t('summary', { name: s.name, closest: list(e.closest), max: percent(e.max), farthest: list(e.farthest), min: percent(e.min) })}
              {e.missing.length > 0 && e.max !== null ? ` ${t('missing', { themes: list(e.missing) })}` : ''}
            </span>
          );
        })}
        <span className="text-fg-muted">{t('reading')}</span>
        {hasGap ? <span className="text-fg-muted">{t('gap')}</span> : null}
      </figcaption>
      {withTable ? (
        <details className="text-sm">
          <summary className="min-h-touch cursor-pointer py-3 font-medium text-accent">{t('showTable')}</summary>
          <table className="w-full border-collapse">
            <caption className="sr-only">{t('tableCaption')}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-2 text-left font-medium text-fg-muted">
                  {t('theme')}
                </th>
                {series.map((s) => (
                  <th key={s.slot} scope="col" className="px-1 py-2 text-left font-semibold break-words">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {axes.map((axis, i) => (
                <tr key={axis.key} className="border-b border-border">
                  <th scope="row" className="py-2 pr-2 text-left font-medium break-words">
                    {axis.priority ? tThemes('priorityTheme', { label: nameOf(axis) }) : nameOf(axis)}
                  </th>
                  {series.map((s) => {
                    const value = s.values[i] ?? null;
                    return (
                      <td key={s.slot} className="px-1 py-2 tabular-nums">
                        {value === null ? <span className="text-fg-muted">{t('missingAxis')}</span> : percent(value)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      ) : null}
    </figure>
  );
}
