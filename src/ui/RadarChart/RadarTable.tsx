'use client';

import { useFormatter, useTranslations } from 'next-intl';
import type { RadarAxis, RadarSeries } from './RadarChart';

export type RadarTableProps = {
  axes: readonly RadarAxis[];
  /** Valeurs de 0 à 100 alignées sur `axes`. */
  series: readonly RadarSeries[];
  /** Déplié d'emblée, quand le radar ne peut pas être tracé ; le lecteur peut toujours replier. */
  defaultOpen?: boolean;
};

/** Tableau repliable des valeurs du radar : la même information que le dessin, sans le dessin. */
export function RadarTable({ axes, series, defaultOpen = false }: RadarTableProps) {
  const t = useTranslations('ui.radarChart');
  const tThemes = useTranslations('ui.themeScoreList');
  const format = useFormatter();
  const percent = (value: number) => format.number(value / 100, { style: 'percent', maximumFractionDigits: 0 });
  const nameOf = (axis: RadarAxis) => (axis.key === 'others' ? tThemes('others') : axis.label);

  return (
    <details open={defaultOpen} className="text-sm">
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
  );
}
