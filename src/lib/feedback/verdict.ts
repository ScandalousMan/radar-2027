// Micro-feedback « Le classement vous semble-t-il juste ? » (012, contracts/report-and-feedback.md
// § 5, data-model.md § 4). Fonctions pures : seuls le verdict, le mode et la version en sortent,
// jamais le classement ni les réponses.
import type { Mode } from '@/core';
import type { MeasureStep } from '@/lib/measure';
import { site } from '@/lib/site';

export type Verdict = 'oui' | 'en-partie' | 'non';

export const verdictStep = (verdict: Verdict): MeasureStep => `verdict-${verdict}`;

/** Traducteur limité à `feedback.verdict` (compatible next-intl). */
export type VerdictTexts = (key: 'subject', values: Record<string, string>) => string;

/** E-mail facultatif : objet seul, sans corps (le commentaire est libre et reste chez l'expéditeur). */
export function verdictMailto({ label, mode, version }: { label: string; mode: Mode; version: number }, t: VerdictTexts): string {
  const subject = t('subject', { verdict: label, mode, version: String(version) });
  return `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}`;
}
