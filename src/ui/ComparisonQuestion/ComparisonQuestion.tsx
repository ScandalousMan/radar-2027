'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { AnnotatedText } from '../AnnotatedText';
import { SeriesMark, type SeriesSlot } from '../ComparisonTable';
import { PositionEvidence, type PositionEvidenceProps } from '../PositionEvidence';
import type { AgreementLevel, ScaleValue } from '../QuestionDetail';
import { QuestionExplanation } from '../QuestionExplanation';

export type ComparisonQuestionCell = Omit<PositionEvidenceProps, 'subject'> & {
  candidateId: string;
  name: string;
  slot: SeriesSlot;
  position: ScaleValue | null;
  /** Accord avec la réponse ; absent quand on ne compare que les candidats entre eux (017). */
  agreement?: AgreementLevel | null;
};

export type ComparisonQuestionView = { questionId: string; text: string; answer: ScaleValue; cells: readonly ComparisonQuestionCell[] };

export type ComparisonQuestionProps = ComparisonQuestionView;

const ANSWER_KEYS = { [-2]: 'stronglyDisagree', [-1]: 'disagree', 0: 'neutral', 1: 'agree', 2: 'stronglyAgree' } as const;
const POSITION_KEYS = { [-2]: 'minus2', [-1]: 'minus1', 0: 'zero', 1: 'plus1', 2: 'plus2' } as const;

/** Une question, la réponse de la personne et la position sourcée de chaque candidat côte à côte. */
export function ComparisonQuestion({ questionId, text, answer, cells }: ComparisonQuestionProps) {
  const statementId = useId();
  const tQuestion = useTranslations('ui.questionDetail');
  const tLikert = useTranslations('ui.likert');
  const tPosition = useTranslations('ui.positionCard.value');
  const tAgreement = useTranslations('results.agreement');
  return (
    <div className="flex flex-col gap-2">
      <h3 id={statementId} className="font-medium break-words">
        <AnnotatedText text={text} />
      </h3>
      <QuestionExplanation questionId={questionId} statement={text} place="results" describedBy={statementId} />
      <p className="text-sm">
        <span className="text-fg-muted">{tQuestion('yourAnswer')}</span>
        {'\u00a0: '}
        {tLikert(ANSWER_KEYS[answer])}
      </p>
      <ul className="grid grid-cols-1 gap-2 md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
        {cells.map(({ candidateId, name, slot, position, agreement, ...evidence }) => (
          <li key={candidateId} data-candidate={candidateId} className="flex min-w-0 flex-col gap-2 rounded-md border border-border p-3">
            <p className="inline-flex items-center gap-1.5 font-semibold break-words">
              <SeriesMark slot={slot} />
              {name}
            </p>
            <p className="text-sm">
              {position === null ? tQuestion('unknown') : tPosition(POSITION_KEYS[position])}
              {agreement ? <span className="font-medium"> · {tAgreement(agreement)}</span> : null}
            </p>
            {position !== null ? <PositionEvidence {...evidence} subject={name} /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
