'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { buttonClassName } from '../Button/classes';
import { CompareToggle } from '../RankingList/CompareToggle';
import { SubjectSummary, type SubjectSummaryView } from '../SubjectSummary';
import { UnrankedReason, type UnrankedReasonView } from './UnrankedReason';

/** `coverage` : part (0 à 1) des questions de la version publiée où la position du candidat est connue. */
export type InsufficientRowView = { id: string; name: string; reason: UnrankedReasonView; coverage: number; withdrawn: boolean; summary: SubjectSummaryView | null };

export type InsufficientListProps = {
  rows: readonly InsufficientRowView[];
  selected: readonly string[];
  maxSelected?: number;
  onOpen: (id: string) => void;
  onToggleCompare: (id: string) => void;
  /** Candidats dont le résumé est ouvert sous 640 px. */
  expanded: ReadonlySet<string>;
  onExpandedChange: (id: string, expanded: boolean) => void;
  onOpenSubject: (id: string, subjectId: string) => void;
  className?: string;
};

/**
 * Candidats en données insuffisantes (FR-007, FR-008) : sans rang ni score global, avec la raison
 * et le même résumé que les classés (017), rendu atténué
 * par la couleur de texte secondaire (contraste AA), jamais par l'opacité seule, et signalé en texte.
 */
export function InsufficientList({ rows, selected, maxSelected = 3, onOpen, onToggleCompare, expanded, onExpandedChange, onOpenSubject, className = '' }: InsufficientListProps) {
  const t = useTranslations('ui.insufficientList');
  const tList = useTranslations('ui.rankingList');
  const tResults = useTranslations('results');
  const headingId = useId();
  const limitId = useId();
  if (rows.length === 0) return null;
  const limitReached = selected.length >= maxSelected;
  return (
    <section aria-labelledby={headingId} className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      <h2 id={headingId} className="text-xl font-semibold">
        {tResults('insufficient.title')}
      </h2>
      <p className="text-sm text-fg-muted">
        {tResults('insufficient.intro')}{' '}
        <Link href="/methodologie#calcul" className="rounded-sm text-accent underline underline-offset-4">
          {tResults('insufficient.methodology')}
        </Link>
      </p>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.id} data-candidate={row.id} className="flex flex-col gap-3 rounded-lg border border-dashed border-border bg-bg p-4 text-fg-muted">
            <div className="flex flex-col gap-1">
              <h3 className="font-medium break-words">{row.name}</h3>
              <UnrankedReason reason={row.reason} className="text-sm text-fg" />
              <p className="text-sm">
                <span className="font-medium">{t('status')}</span>
                {' · '}
                {t('coverage', { percent: Math.round(row.coverage * 100) })}
                {row.withdrawn ? (
                  <>
                    {' · '}
                    {tResults('withdrawn')}
                  </>
                ) : null}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" data-open-candidate={row.id} aria-label={tList('openLabel', { name: row.name })} className={buttonClassName({ variant: 'ghost', size: 'sm' })} onClick={() => onOpen(row.id)}>
                {tList('open')}
              </button>
              <CompareToggle
                id={row.id}
                name={row.name}
                selected={selected.includes(row.id)}
                limitReached={limitReached}
                limitId={limitId}
                label={tList('compare')}
                accessibleLabel={tList('compareLabel', { name: row.name })}
                onToggle={onToggleCompare}
              />
            </div>
            {row.summary ? (
              <SubjectSummary {...row.summary} name={row.name} expanded={expanded.has(row.id)} onExpandedChange={(open) => onExpandedChange(row.id, open)} onOpenSubject={(subjectId) => onOpenSubject(row.id, subjectId)} />
            ) : null}
          </li>
        ))}
      </ul>
      <p id={limitId} className={limitReached ? 'text-sm text-fg-muted' : 'sr-only'}>
        {tList('compareDisabled')}
      </p>
    </section>
  );
}
