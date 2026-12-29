'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { AnnotatedText } from '../AnnotatedText';
import { type EvidenceLevel } from '../EvidenceBadge';
import { PositionEvidence, type QuestionDetailSource } from '../PositionEvidence';
import { QuestionExplanation } from '../QuestionExplanation';

export type ScaleValue = -2 | -1 | 0 | 1 | 2;

/** Palier d'accord (liste fermée FR-015), redéclaré pour ne pas dépendre du cœur. */
export type AgreementLevel = 'identical' | 'close' | 'intermediate' | 'distant' | 'opposite';

export type { QuestionDetailSource };

export type QuestionDetailProps = {
  questionId: string;
  text: string;
  themes: readonly string[];
  answer: ScaleValue | 'skipped';
  position: ScaleValue | null;
  agreement: AgreementLevel | null;
  evidence: EvidenceLevel | null;
  /** Citation du fichier de détail ; `null` : absente. */
  quote?: string | null;
  source?: QuestionDetailSource | null;
  /** État du fichier de détail (citations et sources), chargé à l'ouverture de la fiche. */
  detailState: 'loading' | 'ready' | 'error';
  /** Signalement prérempli de la position affichée (012) ; sans position, aucun lien. */
  reportHref?: string;
  reportEmailHref?: string;
  className?: string;
};

const ANSWER_KEYS = { [-2]: 'stronglyDisagree', [-1]: 'disagree', 0: 'neutral', 1: 'agree', 2: 'stronglyAgree' } as const;
const POSITION_KEYS = { [-2]: 'minus2', [-1]: 'minus1', 0: 'zero', 1: 'plus1', 2: 'plus2' } as const;

/** Une question de la fiche (FR-015 à FR-017) : réponse, position, palier d'accord, preuve, citation, source. */
export function QuestionDetail({ questionId, text, themes, answer, position, agreement, evidence, quote = null, source = null, detailState, reportHref, reportEmailHref, className = '' }: QuestionDetailProps) {
  const t = useTranslations('ui.questionDetail');
  const tLikert = useTranslations('ui.likert');
  const tPosition = useTranslations('ui.positionCard.value');
  const tAgreement = useTranslations('results.agreement');
  const statementId = useId();
  const known = position !== null;
  return (
    <article className={['flex flex-col gap-3 rounded-md border border-border bg-surface p-4', className].filter(Boolean).join(' ')}>
      <div className="flex flex-col gap-1">
        <p className="text-xs text-fg-muted">{themes.join(' · ')}</p>
        <h4 id={statementId} className="font-medium break-words">
          <AnnotatedText text={text} />
        </h4>
        <QuestionExplanation questionId={questionId} statement={text} place="results" describedBy={statementId} />
      </div>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-fg-muted">{t('yourAnswer')}</dt>
        <dd>{answer === 'skipped' ? t('skipped') : tLikert(ANSWER_KEYS[answer])}</dd>
        <dt className="text-fg-muted">{t('position')}</dt>
        <dd>{known ? tPosition(POSITION_KEYS[position]) : t('unknown')}</dd>
        {agreement && answer !== 'skipped' ? (
          <>
            <dt className="text-fg-muted">{t('agreement')}</dt>
            <dd className="font-medium">{tAgreement(agreement)}</dd>
          </>
        ) : null}
      </dl>
      {!known ? <p className="text-sm text-fg-muted">{t('unknownNote')}</p> : null}
      {known ? <PositionEvidence evidence={evidence} quote={quote} source={source} detailState={detailState} reportHref={reportHref} reportEmailHref={reportEmailHref} /> : null}
    </article>
  );
}
