import { afterEach, describe, expect, it, vi } from 'vitest';
import { measureHosts, site } from './site';

describe('site', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('valeurs publiques fixées par la spec', () => {
    expect(site.url).toBe('https://radar-2027-six.vercel.app');
    expect(site.repoUrl).toBe('https://github.com/ScandalousMan/radar-2027');
    expect(site.contactEmail).toBe('radar.presidentielle.2027@gmail.com');
    expect(site.measure.endpoint).toBe('https://gateway.umami.is/api/send');
    expect(site.measure.websiteId).toBe('45f16f96-a064-4830-b25e-03b5f1e51b4d');
  });

  it('hôtes de mesure : défaut sur l’hôte public, sinon liste séparée par des virgules', () => {
    expect(measureHosts(undefined)).toEqual(['radar-2027-six.vercel.app']);
    expect(measureHosts(' , ')).toEqual(['radar-2027-six.vercel.app']);
    expect(measureHosts('localhost, 127.0.0.1')).toEqual(['localhost', '127.0.0.1']);
  });

  it('les variables facultatives surchargent les défauts', async () => {
    vi.stubEnv('NEXT_PUBLIC_MEASURE_HOSTS', 'localhost');
    vi.stubEnv('NEXT_PUBLIC_MEASURE_WEBSITE_ID', 'id-de-test');
    vi.resetModules();
    const { site: configured } = await import('./site');
    expect(configured.measure.hosts).toEqual(['localhost']);
    expect(configured.measure.websiteId).toBe('id-de-test');
  });
});

it('la CSP autorise la connexion à la seule origine de collecte (012, R8)', async () => {
  const { readFileSync } = await import('node:fs');
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: Array<{ headers: Array<{ key: string; value: string }> }> };
  const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')!.value;
  expect(csp).toContain(`connect-src 'self' ${new URL(site.measure.endpoint).origin};`);
});
