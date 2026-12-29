// Contenu des explications côté client (018, R3), demandé à la première ouverture. Un seul fichier
// pour toutes : la requête ne dit pas quelle question est lue.
import { ExplanationsSchema, type Explanations } from '@/core/dataset';

export const EXPLANATIONS_URL = '/data/explanations.json';

let cache: Promise<Explanations> | null = null;

/** Explications validées, gardées en mémoire pour la visite. Un échec n'est pas gardé : l'appel suivant relance la requête. */
export function fetchExplanations(fetcher: typeof fetch = fetch): Promise<Explanations> {
  if (cache) return cache;
  const request = (async () => {
    const response = await fetcher(EXPLANATIONS_URL);
    if (!response.ok) throw new Error(`${EXPLANATIONS_URL} : ${response.status}`);
    return ExplanationsSchema.parse(await response.json());
  })();
  cache = request;
  request.catch(() => {
    if (cache === request) cache = null;
  });
  return request;
}

/** Vide le cache (tests). */
export function resetExplanationsCache(): void {
  cache = null;
}
