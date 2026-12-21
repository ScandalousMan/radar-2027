// Configuration publique du site (012, data-model.md § 2). Rien de secret : tout est visible
// dans le code servi. Les variables `NEXT_PUBLIC_*` sont facultatives et figées au build ;
// elles doivent être lues littéralement pour que Next.js les remplace.

const URL_PUBLIQUE = 'https://radar-2027-six.vercel.app';

/** Identifiant public du site dans Umami Cloud (T004) : ce n'est pas un secret. */
const UMAMI_WEBSITE_ID = '45f16f96-a064-4830-b25e-03b5f1e51b4d';

export type SiteConfig = {
  readonly url: string;
  readonly repoUrl: string;
  readonly contactEmail: string;
  readonly measure: {
    readonly websiteId: string;
    readonly endpoint: string;
    readonly hosts: readonly string[];
  };
};

export function measureHosts(value: string | undefined): readonly string[] {
  const hosts = (value ?? '').split(',').map((h) => h.trim()).filter(Boolean);
  return hosts.length > 0 ? hosts : [new URL(URL_PUBLIQUE).hostname];
}

export const site: SiteConfig = {
  url: URL_PUBLIQUE,
  repoUrl: 'https://github.com/ScandalousMan/radar-2027',
  contactEmail: 'radar.presidentielle.2027@gmail.com',
  measure: {
    websiteId: process.env.NEXT_PUBLIC_MEASURE_WEBSITE_ID?.trim() || UMAMI_WEBSITE_ID,
    endpoint: 'https://gateway.umami.is/api/send',
    hosts: measureHosts(process.env.NEXT_PUBLIC_MEASURE_HOSTS),
  },
};
