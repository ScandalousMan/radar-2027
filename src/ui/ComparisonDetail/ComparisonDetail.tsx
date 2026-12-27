'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ComparisonQuestion, type ComparisonQuestionCell, type ComparisonQuestionView } from '../ComparisonQuestion';

export type ComparisonDetailCell = ComparisonQuestionCell;

export type ComparisonDetailGroup = {
  key: string;
  label: string;
  questions: readonly ComparisonQuestionView[];
};

export type ComparisonDetailProps = {
  groups: readonly ComparisonDetailGroup[];
  /** Premier dépliage d’un thème : le moment de charger les citations et les sources. */
  onOpen?: () => void;
  className?: string;
};

/** Détail par question de la comparaison (012, T036) : un bloc dépliable par thème, fermé au départ. */
export function ComparisonDetail({ groups, onOpen, className = '' }: ComparisonDetailProps) {
  const t = useTranslations('ui.comparisonDetail');
  const tThemes = useTranslations('ui.themeScoreList');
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
              {group.questions.map(({ questionId, ...question }) => (
                <li key={questionId} data-question={questionId}>
                  <ComparisonQuestion {...question} />
                </li>
              ))}
            </ul>
          ) : null}
        </details>
      ))}
    </div>
  );
}
