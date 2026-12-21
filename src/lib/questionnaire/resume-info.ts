// Ce que voit le répondant à l'accueil (data-model § 6). FR-021, FR-024 ; 005 : FR-035a, un
// brouillon complet (aucune question non répondue) devient « terminé » et mène aux résultats.
import type { VersionRegistry } from '@/core';
import { politicalCount } from './reducer';
import type { Draft, ResumeInfo } from './types';

export function resumeInfoFrom(draft: Draft, registry: Pick<VersionRegistry, 'current'> | null): ResumeInfo {
  const versionChanged = registry !== null && draft.bankVersion !== registry.current;
  // Le bloc d'Exemplarité est facultatif (011) : il ne compte ni dans la progression ni dans l'achèvement.
  const political = draft.answers.slice(0, politicalCount(draft));
  const complete = !political.includes('unanswered');
  return {
    mode: draft.mode,
    done: political.filter((a) => a !== 'unanswered').length,
    total: political.length,
    updatedAt: draft.updatedAt,
    status: registry === null ? 'unavailable' : complete ? 'complete' : versionChanged ? 'version-changed' : 'resumable',
    versionChanged,
  };
}
