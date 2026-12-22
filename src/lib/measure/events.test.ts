import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { buildPageView, buildPayload, MEASURE_STEPS, screenClass } from './events';

const event = fc.record(
  {
    name: fc.constantFrom(...MEASURE_STEPS),
    mode: fc.constantFrom('short' as const, 'full' as const),
    version: fc.integer({ min: 1, max: 1000 }),
    path: fc.string(),
    width: fc.integer({ min: 0, max: 8000 }),
  },
  { requiredKeys: ['name', 'version', 'path', 'width'] },
);

describe('buildPayload', () => {
  it('propriétés : liste fermée de champs, chemin nu, data ⊆ {mode, version}', () => {
    fc.assert(
      fc.property(event, (e) => {
        const body = buildPayload(e, { websiteId: 'site', hostname: 'h' });
        expect(Object.keys(body).sort()).toEqual(['payload', 'type']);
        expect(Object.keys(body.payload).sort()).toEqual(['data', 'hostname', 'name', 'screen', 'url', 'website']);
        expect(Object.keys(body.payload.data).every((k) => k === 'mode' || k === 'version')).toBe(true);
        expect(body.payload.url.startsWith('/')).toBe(true);
        expect(body.payload.url).not.toMatch(/[?#]/);
        expect(['360x800', '768x1024', '1440x900']).toContain(body.payload.screen);
      }),
    );
  });

  it('fragment et query retirés, mode traduit', () => {
    const body = buildPayload({ name: 'partage', mode: 'full', version: 6, path: '/resultats?x=1#1.abc', width: 375 }, { websiteId: 'w', hostname: 'h' });
    expect(body.payload).toEqual({ website: 'w', hostname: 'h', url: '/resultats', screen: '360x800', name: 'partage', data: { mode: 'complet', version: 6 } });
    expect(buildPayload({ name: 'accueil-vu', version: 1, path: '/', width: 1440 }, { websiteId: 'w', hostname: 'h' }).payload.data).toEqual({ version: 1 });
  });

  it('page vue : quatre champs, ni étape, ni mode, ni version', () => {
    expect(buildPageView({ path: '/resultats?x=1#1.abc', width: 375 }, { websiteId: 'w', hostname: 'h' })).toEqual({
      type: 'event',
      payload: { website: 'w', hostname: 'h', url: '/resultats', screen: '360x800' },
    });
  });

  it('classes d’écran aux bornes', () => {
    expect([767, 768, 1279, 1280].map(screenClass)).toEqual(['360x800', '768x1024', '768x1024', '1440x900']);
  });
});
