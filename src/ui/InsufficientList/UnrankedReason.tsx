'use client';

import { useTranslations } from 'next-intl';

/** Raison typée du cœur (017, R7), redéclarée pour ne pas en dépendre. */
export type UnrankedReasonView =
  | { kind: 'no-answer' }
  | { kind: 'too-few-positions'; known: number; answered: number; required: number }
  | { kind: 'too-few-on-priorities'; known: number; answered: number };

/** Pourquoi un candidat n'est pas classé : même texte dans la liste et dans la fiche. */
export function UnrankedReason({ reason, className }: { reason: UnrankedReasonView; className?: string }) {
  const t = useTranslations('ui.insufficientList.reason');
  return (
    <p className={className}>
      {reason.kind === 'no-answer'
        ? t('noAnswer')
        : reason.kind === 'too-few-positions'
          ? t('positions', { known: reason.known, answered: reason.answered, required: reason.required })
          : t('priorities', { known: reason.known, answered: reason.answered })}
    </p>
  );
}
