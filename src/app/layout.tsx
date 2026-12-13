import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { appearanceInitScript } from '@/lib/appearance';
import { site } from '@/lib/site';
import { PageShell } from '@/ui/PageShell';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const common = await getTranslations('common');
  const home = await getTranslations('home');
  return {
    // Adresse publique : les images d'aperçu (fichiers `opengraph-image`, `twitter-image`) y sont résolues.
    metadataBase: new URL(site.url),
    openGraph: { title: home('title'), description: home('description'), type: 'website', siteName: common('siteName') },
    twitter: { card: 'summary_large_image' },
    title: { default: common('siteName'), template: `%s · ${common('siteName')}` },
    description: home('description'),
    icons: { icon: '/favicon.svg' },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Apparence initiale posée avant le premier rendu : aucun clignotement (FR-010). */}
        <script dangerouslySetInnerHTML={{ __html: appearanceInitScript }} />
      </head>
      <body>
        <NextIntlClientProvider>
          <PageShell>{children}</PageShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
