'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useId, type ReactNode } from 'react';
import { buttonClassName } from '../Button/classes';

/** `percent` `null` : pas assez de données ; `hasQuestions` : la fiche a des questions à montrer sur ce sujet. */
export type SummaryRowView = { subjectId: string; label: string; percent: number | null; count: number; hasQuestions: boolean };

/** Sujets clés, sujets les plus et les moins alignés ; `flat` : tous les autres sujets au même pourcentage. */
export type SubjectSummaryView = {
  priorities: readonly SummaryRowView[];
  most: readonly SummaryRowView[];
  least: readonly SummaryRowView[];
  flat: null | { percent: number; count: number };
};

export type SubjectSummaryProps = SubjectSummaryView & {
  /** Nom du candidat, pour les noms accessibles. */
  name: string;
  /** Autres listes ouvertes sous 640 px ; au-delà, tout est visible. */
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onOpenSubject: (subjectId: string) => void;
};

/** Résumé d'un candidat (017) : où la personne le rejoint, et où elle s'en éloigne. */
export function SubjectSummary({ name, priorities, most, least, flat, expanded, onExpandedChange, onOpenSubject }: SubjectSummaryProps) {
  const t = useTranslations('ui.subjectSummary');
  const tThemes = useTranslations('ui.themeScoreList');
  const format = useFormatter();
  const id = useId();
  const percentText = (percent: number) => format.number(percent / 100, { style: 'percent', maximumFractionDigits: 0 });

  const subject = ({ subjectId, label, percent, count, hasQuestions }: SummaryRowView): ReactNode => {
    const missing = percent === null;
    const content = (
      <>
        <span className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 font-medium break-words">{label}</span>
          {missing ? null : <span className="shrink-0 font-medium tabular-nums">{percentText(percent)}</span>}
        </span>
        {missing ? null : (
          <span aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <span className="block h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </span>
        )}
        <span className="text-xs text-fg-muted">{missing ? tThemes('undefined') : t('count', { count })}</span>
      </>
    );
    const box = 'flex min-h-touch w-full flex-col justify-center gap-1 px-2 py-1.5 text-left text-sm text-fg';
    if (!hasQuestions) return <p className={box}>{content}</p>;
    return (
      <button
        type="button"
        data-open-subject={subjectId}
        className="relative w-full rounded-md transition-colors hover:bg-border/40 active:bg-border/60"
        onClick={() => onOpenSubject(subjectId)}
      >
        {/* Le texte visible, trop court hors contexte, est remplacé par une phrase pour les lecteurs d'écran. */}
        <span aria-hidden="true" className={box}>
          {content}
        </span>
        <span className="sr-only">{missing ? t('openMissing', { label, name }) : t('open', { label, percent: percentText(percent), name, count })}</span>
      </button>
    );
  };

  const list = (key: 'priorities' | 'most' | 'least', rows: readonly SummaryRowView[]): ReactNode =>
    rows.length === 0 ? null : (
      <div data-subjects={key} className="flex min-w-0 flex-col gap-1">
        <h4 id={`${id}-${key}`} className="px-2 text-sm font-semibold text-fg">
          {t(key)}
        </h4>
        <ul aria-labelledby={`${id}-${key}`} className="flex flex-col gap-1">
          {rows.map((row) => (
            <li key={row.subjectId}>{subject(row)}</li>
          ))}
        </ul>
      </div>
    );

  const hasOthers = most.length > 0 || least.length > 0 || flat !== null;
  return (
    <div className="grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-3">
      {list('priorities', priorities)}
      {hasOthers ? (
        <>
          <div className="sm:hidden">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`${id}-others`}
              aria-label={t(expanded ? 'lessLabel' : 'moreLabel', { name })}
              className={buttonClassName({ variant: 'ghost', size: 'sm' })}
              onClick={() => onExpandedChange(!expanded)}
            >
              {t(expanded ? 'less' : 'more')}
            </button>
          </div>
          {/* Masqué par le CSS et l'état reçu, jamais par une mesure d'écran ; au-delà de 640 px, deux colonnes de la grille. */}
          <div id={`${id}-others`} className={`${expanded ? 'flex' : 'hidden'} flex-col gap-3 sm:contents`}>
            {list('most', most)}
            {list('least', least)}
            {flat ? <p className="px-2 text-sm text-fg sm:col-span-2">{t('flat', { count: flat.count, percent: percentText(flat.percent) })}</p> : null}
          </div>
        </>
      ) : null}
    </div>
  );
}
