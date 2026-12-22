'use client';

import { useTranslations } from 'next-intl';
import { Button } from '../Button';
import type { PublishedVote } from '@/core/dataset';
import { EvidenceBadge, type EvidenceLevel } from '../EvidenceBadge';
import { VoteContext } from '../VoteContext';

export type QuestionDetailSource = {
  title: string;
  /** Date déjà formatée selon sa précision. */
  date: string;
  url: string;
  /** Vote du candidat sur cette page de scrutin et répartition de son groupe (014). */
  vote?: PublishedVote;
};

export type PositionEvidenceProps = {
  evidence: EvidenceLevel | null;
  /** Citation du fichier de détail ; `null` : absente. */
  quote?: string | null;
  source?: QuestionDetailSource | null;
  /** État du fichier de détail (citations et sources). */
  detailState: 'loading' | 'ready' | 'error';
  /** Signalement prérempli de la position affichée (012). */
  reportHref?: string;
  reportEmailHref?: string;
  /** Nom lu après les liens de signalement quand plusieurs candidats sont côte à côte. */
  subject?: string;
};

/** Preuve d’une position connue : niveau, citation, source (avec le vote s’il s’agit d’un scrutin) et « Signaler une erreur ». */
export function PositionEvidence({ evidence, quote = null, source = null, detailState, reportHref, reportEmailHref, subject }: PositionEvidenceProps) {
  const t = useTranslations('ui.questionDetail');
  return (
    <>
      {evidence ? (
        <div className="flex flex-col gap-2">
          <div>
            <EvidenceBadge level={evidence} />
          </div>
          {detailState === 'loading' ? (
            <p className="text-sm text-fg-muted">{t('loading')}</p>
          ) : detailState === 'error' ? (
            <p className="text-sm text-fg-muted">{t('error')}</p>
          ) : (
            <>
              {quote ? (
                <figure className="flex flex-col gap-1">
                  <figcaption className="sr-only">{t('quoteLabel')}</figcaption>
                  <blockquote className="border-l-4 border-border pl-3 text-sm break-words italic">{quote}</blockquote>
                </figure>
              ) : (
                <p className="text-sm text-fg-muted">{t('quoteMissing')}</p>
              )}
              {source ? (
                <p className="text-sm break-words">
                  <span className="text-fg-muted">{t('source')}</span>
                  {'\u00a0: '}
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="rounded-sm text-accent underline underline-offset-4">
                    {source.title}
                    <span className="sr-only"> {t('newTab')}</span>
                  </a>
                  {' · '}
                  {source.date}
                </p>
              ) : null}
              {source?.vote ? <VoteContext vote={source.vote} date={source.date} /> : null}
            </>
          )}
        </div>
      ) : null}
      {reportHref ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" href={reportHref} target="_blank" rel="noopener noreferrer">
            {t('report')}
            <span className="sr-only">
              {subject ? ` · ${subject}` : ''} {t('newTab')}
            </span>
          </Button>
          {reportEmailHref ? (
            <Button variant="ghost" size="sm" href={reportEmailHref} aria-label={subject ? `${t('reportEmailLabel')} · ${subject}` : t('reportEmailLabel')}>
              {t('reportEmail')}
            </Button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
