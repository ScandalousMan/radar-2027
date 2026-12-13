// Dédoublonnage par entrée d'historique (012, R7) : ni cookie ni stockage, le marqueur vit dans
// `history.state`, propre à l'onglet. L'état du routeur Next déjà présent est conservé.
import type { MeasureStep } from './events';

const KEY = 'radarMeasured';

type HistoryLike = Pick<History, 'state' | 'replaceState'>;

function stateOf(h: HistoryLike): Record<string, unknown> {
  return typeof h.state === 'object' && h.state !== null ? (h.state as Record<string, unknown>) : {};
}

function marked(h: HistoryLike): readonly unknown[] {
  const value = stateOf(h)[KEY];
  return Array.isArray(value) ? value : [];
}

/**
 * Marque l'entrée courante pour `step`. Faux si elle porte déjà ce nom ou l'un de `group`
 * (les deux noms des résultats comptent pour une seule étape).
 */
export function claimEntry(step: MeasureStep, group: readonly MeasureStep[] = [step], h: HistoryLike = window.history): boolean {
  const done = marked(h);
  if (group.some((s) => done.includes(s))) return false;
  h.replaceState({ ...stateOf(h), [KEY]: [...done, step] }, '');
  return true;
}
