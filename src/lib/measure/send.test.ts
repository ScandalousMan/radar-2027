import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildPayload } from './events';
import { send, shouldSend, type MeasureEnv } from './send';

const env: MeasureEnv = { hostname: 'h', doNotTrack: null, gpc: undefined, config: { websiteId: 'w', hosts: ['h'] } };
const body = buildPayload({ name: 'accueil-vu', version: 1, path: '/', width: 400 }, { websiteId: 'w', hostname: 'h' });
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => vi.restoreAllMocks());

describe('shouldSend', () => {
  it('vrai seulement si identifiant, hôte listé, ni DNT ni GPC', () => {
    expect(shouldSend(env)).toBe(true);
    expect(shouldSend({ ...env, config: { websiteId: '', hosts: ['h'] } })).toBe(false);
    expect(shouldSend({ ...env, hostname: 'preview.example' })).toBe(false);
    expect(shouldSend({ ...env, doNotTrack: '1' })).toBe(false);
    expect(shouldSend({ ...env, gpc: true })).toBe(false);
  });
});

describe('send', () => {
  it('POST sans cookie ni référent, différé, sans écriture de cookie ni de stockage', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const setCookie = vi.spyOn(document, 'cookie', 'set');
    send('https://collect.example/api/send', body, fetcher);
    expect(fetcher).not.toHaveBeenCalled();
    await flush();
    expect(fetcher).toHaveBeenCalledWith('https://collect.example/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    expect(setItem).not.toHaveBeenCalled();
    expect(setCookie).not.toHaveBeenCalled();
  });

  it('échec réseau ou exception : rien ne remonte, aucun nouvel essai, aucune trace', async () => {
    const error = vi.spyOn(console, 'error');
    const rejected = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('bloqué'));
    const thrown = vi.fn<typeof fetch>(() => {
      throw new Error('absent');
    });
    send('x', body, rejected);
    send('x', body, thrown);
    await flush();
    expect(rejected).toHaveBeenCalledTimes(1);
    expect(thrown).toHaveBeenCalledTimes(1);
    expect(error).not.toHaveBeenCalled();
  });
});
