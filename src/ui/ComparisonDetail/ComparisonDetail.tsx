'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { AnnotatedText } from '../AnnotatedText';
import { SeriesMark } from '../ComparisonTable';
import { type EvidenceLevel } from '../EvidenceBadge';
import { PositionEvidence, type PositionEvidenceProps } from '../PositionEvidence';
import type { AgreementLevel, ScaleValue } from '../QuestionDetail';

export type ComparisonDetailCell = Omit<PositionEvidenceProps, 'subject' | 'evidence' | 'detailState'> & {
  candidateId: string;
  name: string;
  slot: 1 | 2 | 3 | 4;
  position: ScaleValue | null;
  agreement: AgreementLevel | null;
  evidence: EvidenceLevel | null;
  detailState: PositionEvidenceProps['detailState'];
};

export type ComparisonDetailGroup = {
  key: string;
  label: string;
  questions: readonly { questionId: string; text: string; answer: ScaleValue; cells: readonly ComparisonDetailCell[] }[];
};

export type ComparisonDetailProps = {
  groups: readonly ComparisonDetailGroup[];
  /** Premier dépliage d’un thème : le moment de charger les citations et les sources. */
  onOpen?: () => void;
  className?: string;
};

const ANSWER_KEYS = { [-2]: 'stronglyDisagree', [-1]: 'disagree', 0: 'neutral', 1: 'agree', 2: 'stronglyAgree' } as const;
const POSITION_KEYS = { [-2]: 'minus2', [-1]: 'minus1', 0: 'zero', 1: 'plus1', 2: 'plus2' } as const;

/** Détail par question de la comparaison (012, T036) : un bloc dépliable par thème, fermé au départ. */
export function ComparisonDetail({ groups, onOpen, className = '' }: ComparisonDetailProps) {
  const t = useTranslations('ui.comparisonDetail');
  const tQuestion = useTranslations('ui.questionDetail');
  const tThemes = useTranslations('ui.themeScoreList');
  const tLikert = useTranslations('ui.likert');
  const tPosition = useTranslations('ui.positionCard.value');
  const tAgreement = useTranslations('results.agreement');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());

  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      {groups.map((group) => (
        <details
          key={group.key}
          data-group={group.key}
          className="rounded-md border border-border bg-surface"
          onToggle={(event) => {
            const isOpen = event.currentTarget.open;
            if (isOpen) onOpen?.();
            setOpen((current) => {
              if (current.has(group.key) === isOpen) return current;
              const next = new Set(current);
              if (isOpen) next.add(group.key);
              else next.delete(group.key);
              return next;
            });
          }}
        >
          <summary className="min-h-touch cursor-pointer p-3 font-medium break-words">
            {group.key === 'others' ? tThemes('others') : group.label}
            <span className="font-normal text-fg-muted"> · {t('count', { count: group.questions.length })}</span>
          </summary>
          {open.has(group.key) ? (
            <ul className="flex flex-col gap-4 border-t border-border p-3">
              {group.questions.map((q) => (
                <li key={q.questionId} data-question={q.questionId} className="flex flex-col gap-2">
                  <h3 className="font-medium break-words">
                    <AnnotatedText text={q.text} />
                  </h3>
                  <p className="text-sm">
                    <span className="text-fg-muted">{tQuestion('yourAnswer')}</span>
                    {'\u00a0: '}
                    {tLikert(ANSWER_KEYS[q.answer])}
                  </p>
                  <ul className="grid grid-cols-1 gap-2 md:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
                    {q.cells.map((cell) => (
                      <li key={cell.candidateId} data-candidate={cell.candidateId} className="flex min-w-0 flex-col gap-2 rounded-md border border-border p-3">
                        <p className="inline-flex items-center gap-1.5 font-semibold break-words">
                          <SeriesMark slot={cell.slot} />
                          {cell.name}
                        </p>
                        <p className="text-sm">
                          {cell.position === null ? tQuestion('unknown') : tPosition(POSITION_KEYS[cell.position])}
                          {cell.agreement ? <span className="font-medium"> · {tAgreement(cell.agreement)}</span> : null}
                        </p>
                        {cell.position !== null ? (
                          <PositionEvidence evidence={cell.evidence} quote={cell.quote} source={cell.source} detailState={cell.detailState} reportHref={cell.reportHref} reportEmailHref={cell.reportEmailHref} subject={cell.name} />
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          ) : null}
        </details>
      ))}
    </div>
  );
}
