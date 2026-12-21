// Contrôles propres à la publication (011 contracts/validation-rules.md) : ils dépendent de la date de
// publication, donc jamais de `data:validate`. Tous sont exécutés avant toute écriture, simulation
// comprise ; une seule violation suffit à refuser.
import type { RuleContext, Violation } from '../rules/types';
import { EXEM_FRESH, EXEM_JOURNAL, EXEM_LEGAL } from './exemplarity-checks';

export type PublishCheck = { code: string; run: (ctx: RuleContext, publishedAt: string) => Violation[] };

export const PUBLISH_CHECKS: readonly PublishCheck[] = [EXEM_FRESH, EXEM_JOURNAL, EXEM_LEGAL];

export function runPublishChecks(ctx: RuleContext, publishedAt: string, checks: readonly PublishCheck[] = PUBLISH_CHECKS): Violation[] {
  return checks.flatMap((c) => c.run(ctx, publishedAt));
}

/** Message de refus : une ligne par violation. */
export function refusal(violations: readonly Violation[]): string {
  return `Publication refusée : ${violations.length} contrôle(s) en échec.\n${violations.map((v) => `  ✗ ${v.rule} ${v.entity.id} : ${v.message}`).join('\n')}`;
}
