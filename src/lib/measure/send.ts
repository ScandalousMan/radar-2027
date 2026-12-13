// Envoi à l'API de collecte, sans script tiers (012, R2, R4) : « tire et oublie », sans cookie,
// sans référent, sans nouvel essai ni trace console.
import type { UmamiSendBody } from './events';

export type MeasureEnv = {
  readonly hostname: string;
  readonly doNotTrack: string | null | undefined;
  readonly gpc: boolean | undefined;
  readonly config: { readonly websiteId: string; readonly hosts: readonly string[] };
};

export function shouldSend({ hostname, doNotTrack, gpc, config }: MeasureEnv): boolean {
  return config.websiteId !== '' && config.hosts.includes(hostname) && doNotTrack !== '1' && gpc !== true;
}

export function send(endpoint: string, body: UmamiSendBody, fetcher: typeof fetch = fetch): void {
  // Différé hors du chemin de rendu ; toute erreur est avalée.
  queueMicrotask(() => {
    try {
      void fetcher(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      }).catch(() => {});
    } catch {
      // API absente ou refusée : la mesure ne doit jamais gêner le site (FR-010).
    }
  });
}
