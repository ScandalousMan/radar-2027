import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claimEntry } from './once';
import { setOwnCompletion, takeOwnCompletion } from './completion';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('relais de fin de parcours', () => {
  it('consommé une seule fois', () => {
    expect(takeOwnCompletion()).toBe(false);
    setOwnCompletion();
    expect(takeOwnCompletion()).toBe(true);
    expect(takeOwnCompletion()).toBe(false);
  });
});

describe('claimEntry', () => {
  beforeEach(() => window.history.replaceState(null, ''));

  it('même entrée non recomptée, autre entrée recomptée, état existant conservé', () => {
    window.history.replaceState({ autre: 1 }, '');
    expect(claimEntry('accueil-vu')).toBe(true);
    expect(claimEntry('accueil-vu')).toBe(false);
    expect(window.history.state).toEqual({ autre: 1, radarMeasured: ['accueil-vu'] });
    window.history.pushState(null, '');
    expect(claimEntry('accueil-vu')).toBe(true);
  });

  it('un groupe compte pour une seule étape', () => {
    const group = ['resultats-affiches', 'resultats-partages-ouverts'] as const;
    expect(claimEntry('resultats-affiches', group)).toBe(true);
    expect(claimEntry('resultats-partages-ouverts', group)).toBe(false);
  });
});

describe('track, trackResults', () => {
  const fetcher = vi.fn<typeof fetch>();
  const names = () => fetcher.mock.calls.map(([, init]) => (JSON.parse(String(init!.body)) as { payload: { name?: string } }).payload.name ?? 'page vue');

  async function load(hosts = 'localhost') {
    vi.stubEnv('NEXT_PUBLIC_MEASURE_HOSTS', hosts);
    vi.resetModules();
    return import('./index');
  }

  beforeEach(() => {
    window.history.replaceState(null, '');
    fetcher.mockReset().mockResolvedValue(new Response());
    vi.stubGlobal('fetch', fetcher);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('résultats : parcours puis rechargement de la même entrée, puis lien partagé', async () => {
    const measure = await load();
    measure.setOwnCompletion();
    measure.trackResults({ mode: 'short', version: 1 });
    measure.trackResults({ mode: 'short', version: 1 });
    window.history.pushState(null, '');
    measure.trackResults({ mode: 'short', version: 1 });
    await flush();
    expect(names()).toEqual(['page vue', 'resultats-affiches', 'page vue', 'resultats-partages-ouverts']);
  });

  it('page vue à l’affichage d’une page seulement, jamais sur une action', async () => {
    const measure = await load();
    measure.trackOncePerEntry('accueil-vu', { version: 1 });
    measure.trackOncePerEntry('accueil-vu', { version: 1 });
    measure.track('sujets-valides', { version: 1 });
    await flush();
    expect(names()).toEqual(['page vue', 'accueil-vu', 'sujets-valides']);
  });

  it('hôte non listé ou version nulle : aucune requête', async () => {
    (await load('example.org')).track('partage', { version: 1 });
    (await load()).track('accueil-vu', { version: 0 });
    await flush();
    expect(fetcher).not.toHaveBeenCalled();
  });
});
