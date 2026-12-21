'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef, useState } from 'react';
import type { Verdict } from '@/lib/feedback/verdict';
import { Button } from '../Button';

export type FairnessPromptProps = {
  /** Verdict déjà donné pendant cet affichage des résultats : le remerciement est rendu d'emblée. */
  defaultVerdict?: Verdict | null;
  /** Appelé une seule fois, au premier choix. Le composant ne fait aucun appel réseau. */
  onVerdict: (verdict: Verdict) => void;
  /** Lien e-mail facultatif, proposé après le choix. */
  mailtoHref: (verdict: Verdict) => string;
  className?: string;
};

const CHOICES = [
  ['oui', 'yes'],
  ['en-partie', 'partly'],
  ['non', 'no'],
] as const satisfies readonly (readonly [Verdict, string])[];

/** « Le classement vous semble-t-il juste ? » : un clic, puis remerciement (FR-013, FR-014). */
export function FairnessPrompt({ defaultVerdict = null, onVerdict, mailtoHref, className = '' }: FairnessPromptProps) {
  const t = useTranslations('ui.fairnessPrompt');
  const [verdict, setVerdict] = useState<Verdict | null>(defaultVerdict);
  const clicked = useRef(false);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const titleId = useId();

  // Les boutons disparaissent : le focus passe au lien qui les remplace, jamais au début de la page.
  useEffect(() => {
    if (verdict && clicked.current) linkRef.current?.focus();
  }, [verdict]);

  const choose = (next: Verdict) => {
    if (clicked.current) return;
    clicked.current = true;
    setVerdict(next);
    onVerdict(next);
  };

  return (
    <section aria-labelledby={titleId} className={['flex flex-col gap-3 rounded-lg border border-border bg-surface p-4', className].filter(Boolean).join(' ')}>
      <h2 id={titleId} className="text-xl font-semibold">
        {t('question')}
      </h2>
      {verdict ? null : (
        <div role="group" aria-labelledby={titleId} className="flex flex-wrap gap-2">
          {CHOICES.map(([value, key]) => (
            <Button key={value} variant="secondary" onClick={() => choose(value)}>
              {t(key)}
            </Button>
          ))}
        </div>
      )}
      {/* Zone présente avant le clic, pour que le remerciement soit annoncé. */}
      <p aria-live="polite" className="font-medium">
        {verdict ? t('thanks') : ''}
      </p>
      {verdict ? (
        <a ref={linkRef} href={mailtoHref(verdict)} className="inline-flex min-h-touch items-center self-start rounded-sm text-accent underline underline-offset-4">
          {t('comment')}
        </a>
      ) : null}
    </section>
  );
}
