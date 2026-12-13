import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { site } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('legal');
  return { title: t('title'), description: t('description') };
}

const H2 = 'text-2xl font-semibold tracking-tight';
const SECTION = 'flex flex-col gap-3';
const LINK = 'rounded-sm break-all text-accent underline underline-offset-4';

/** Mentions légales (012, FR-005 ; LCEN art. 6-III : identification de l'éditeur et de l'hébergeur). */
export default async function LegalPage() {
  const t = await getTranslations('legal');
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
      <section className={SECTION}>
        <h2 className={H2}>{t('publisher.title')}</h2>
        <p>{t('publisher.body')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('director.title')}</h2>
        <p>{t('director.body')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('host.title')}</h2>
        <p>{t('host.body')}</p>
        <address className="not-italic">
          {t('host.name')}
          <br />
          {t('host.street')}
          <br />
          {t('host.city')}
          <br />
          {t('host.country')}
        </address>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('contact.title')}</h2>
        <p>
          {t('contact.body')}{' '}
          <a href={`mailto:${site.contactEmail}`} className={LINK}>
            {site.contactEmail}
          </a>
        </p>
      </section>
    </div>
  );
}
