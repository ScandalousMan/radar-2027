// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXPLANATIONS_URL, fetchExplanations, resetExplanationsCache } from './load';

const FILE = { updatedAt: '2026-12-28', checklist: [], explanations: [] };
const respond = (body: unknown, ok = true) => vi.fn(async () => ({ ok, status: ok ? 200 : 404, json: async () => body }) as Response);

afterEach(() => resetExplanationsCache());

describe('fetchExplanations', () => {
  it('une seule requête, sans paramètre, même pour deux appels simultanés', async () => {
    const fetcher = respond(FILE);
    const [a, b] = await Promise.all([fetchExplanations(fetcher), fetchExplanations(fetcher)]);
    expect(a).toEqual(FILE);
    expect(b).toBe(a);
    expect(await fetchExplanations(fetcher)).toBe(a);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(EXPLANATIONS_URL);
    expect(EXPLANATIONS_URL).toBe('/data/explanations.json');
  });

  it.each([
    ['fichier absent', respond(null, false)],
    ['fichier invalide', respond({ updatedAt: 'x' })],
    ['réseau coupé', vi.fn(async () => Promise.reject(new TypeError('réseau')))],
  ])('%s : échec, puis un nouvel essai relance la requête', async (_, failing) => {
    await expect(fetchExplanations(failing as typeof fetch)).rejects.toThrow();
    expect(await fetchExplanations(respond(FILE))).toEqual(FILE);
  });
});
