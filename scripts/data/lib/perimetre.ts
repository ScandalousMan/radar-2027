// Lecture des revues de périmètre (011 FR-002, FR-003) : fonctions pures sur le corpus chargé.
import type { Corpus, PerimeterItem, PerimeterReview } from './schema';

/** Dernière revue arbitrée (par identifiant daté), ou `null` ; une revue non arbitrée ne compte pas. */
export function lastArbitratedReview(reviews: readonly PerimeterReview[]): PerimeterReview | null {
  let last: PerimeterReview | null = null;
  for (const r of reviews) if (r.arbitratedAt !== undefined && (last === null || r.id > last.id)) last = r;
  return last;
}

/** Candidats au statut déclaré à la fin du jour `date`, d'après leur historique. */
export function declaredAt(corpus: Pick<Corpus, 'candidates'>, date: string): string[] {
  return corpus.candidates
    .filter((c) => {
      const past = c.history.filter((h) => h.at <= date);
      const latest = past.reduce<(typeof past)[number] | null>((best, h) => (best === null || h.at >= best.at ? h : best), null);
      return latest?.status === 'declared';
    })
    .map((c) => c.id);
}

/** Cas reportés (`deferred`) qu'aucune revue postérieure n'a tranchés pour la même personne. */
export function openUncertain(reviews: readonly PerimeterReview[]): { review: string; item: PerimeterItem }[] {
  const open = new Map<string, { review: string; item: PerimeterItem }>();
  for (const r of [...reviews].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    for (const item of r.items) {
      if (item.decision?.outcome === 'deferred') open.set(item.person, { review: r.id, item });
      else if (item.decision) open.delete(item.person);
    }
  }
  return [...open.values()];
}
