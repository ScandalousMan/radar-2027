// Point d'entrée de la mesure d'usage (012, contracts/measurement-events.md § 4). Appelé depuis
// la couche application seulement. Aucune erreur ne remonte à l'appelant.
import { site } from '@/lib/site';
import { takeOwnCompletion } from './completion';
import { buildPayload, type MeasureContext, type MeasureStep } from './events';
import { claimEntry } from './once';
import { send, shouldSend } from './send';

export { setOwnCompletion } from './completion';
export type { MeasureContext, MeasureStep } from './events';

const RESULTS: readonly MeasureStep[] = ['resultats-affiches', 'resultats-partages-ouverts'];

export function track(step: MeasureStep, context: MeasureContext): void {
  try {
    // Aucune version publiée : rien à mesurer.
    if (context.version < 1) return;
    const { hostname, pathname } = window.location;
    const env = {
      hostname,
      doNotTrack: navigator.doNotTrack,
      gpc: (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl,
      config: site.measure,
    };
    if (!shouldSend(env)) return;
    send(site.measure.endpoint, buildPayload({ ...context, name: step, path: pathname, width: window.innerWidth }, { websiteId: site.measure.websiteId, hostname }));
  } catch {
    // La mesure ne doit jamais gêner le site (FR-010).
  }
}

export function trackOncePerEntry(step: MeasureStep, context: MeasureContext): void {
  try {
    if (claimEntry(step)) track(step, context);
  } catch {
    // `replaceState` refusé : l'événement est abandonné plutôt que compté deux fois.
  }
}

/** Classement rendu : issu de ce parcours (relais présent) ou ouvert depuis un partage (R6). */
export function trackResults(context: MeasureContext): void {
  const step: MeasureStep = takeOwnCompletion() ? 'resultats-affiches' : 'resultats-partages-ouverts';
  try {
    if (claimEntry(step, RESULTS)) track(step, context);
  } catch {
    // Voir `trackOncePerEntry`.
  }
}
