// Seule requête hors du site autorisée (012, constitution 1.1.1, Principe II) : l'envoi d'un
// événement de mesure, à la liste fermée de champs. Le détail est vérifié par `measure.spec.ts`.
import { expect, type Request } from '@playwright/test';

export const MEASURE_ENDPOINT = 'https://gateway.umami.is/api/send';

/** Vrai pour un envoi de mesure, après contrôle de sa forme : méthode et champs fermés. */
export function isCleanMeasureRequest(request: Request): boolean {
  if (request.url() !== MEASURE_ENDPOINT) return false;
  expect(request.method()).toBe('POST');
  const { payload, type, ...rest } = request.postDataJSON() as { type: string; payload: Record<string, unknown> & { data?: object } };
  expect([type, rest]).toEqual(['event', {}]);
  // Page vue : les seuls champs communs, sans étape ni données.
  const page = ['hostname', 'screen', 'url', 'website'];
  expect(Object.keys(payload).sort()).toEqual('name' in payload ? ['data', 'hostname', 'name', 'screen', 'url', 'website'] : page);
  expect(Object.keys(payload.data ?? {}).filter((key) => key !== 'mode' && key !== 'version')).toEqual([]);
  return true;
}
