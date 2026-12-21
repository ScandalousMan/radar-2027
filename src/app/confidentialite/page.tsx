import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { site } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('privacy');
  return { title: t('title'), description: t('description') };
}

const H2 = 'text-2xl font-semibold tracking-tight';
const SECTION = 'flex flex-col gap-3';
const LIST = 'flex list-disc flex-col gap-1 pl-5';
const LINK = 'rounded-sm break-all text-accent underline underline-offset-4';

/**
 * Politique de confidentialité (012, FR-005, FR-007, FR-008). Elle décrit exactement le contrat
 * `specs/012-lancement-feedback/contracts/measurement-events.md` : tout changement de la mesure
 * se reporte ici.
 */
export default async function PrivacyPage() {
  const t = await getTranslations('privacy');
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-lg text-fg-muted">{t('intro')}</p>
      </header>
      <section className={SECTION}>
        <h2 className={H2}>{t('measured.title')}</h2>
        <p>{t('measured.intro')}</p>
        <ul className={LIST}>
          {(['home', 'themes', 'start', 'results', 'share', 'verdict'] as const).map((key) => (
            <li key={key}>{t(`measured.steps.${key}`)}</li>
          ))}
        </ul>
        <p>{t('measured.fieldsIntro')}</p>
        <ul className={LIST}>
          {(['step', 'mode', 'path', 'version', 'screen', 'technical'] as const).map((key) => (
            <li key={key}>{t(`measured.fields.${key}`)}</li>
          ))}
        </ul>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('never.title')}</h2>
        <p>{t('never.body')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('service.title')}</h2>
        <p>{t('service.body')}</p>
        <p>{t('service.ip')}</p>
        <p>{t('service.retention')}</p>
        <p>{t('service.cookies')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('optout.title')}</h2>
        <p>{t('optout.body')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('local.title')}</h2>
        <p>{t('local.body')}</p>
        <p>{t('local.host')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('reports.title')}</h2>
        <p>{t('reports.github')}</p>
        <p>{t('reports.email')}</p>
      </section>
      <section className={SECTION}>
        <h2 className={H2}>{t('rights.title')}</h2>
        <p>{t('rights.controller')}</p>
        <p>
          {t('rights.body')}{' '}
          <a href={`mailto:${site.contactEmail}`} className={LINK}>
            {site.contactEmail}
          </a>
        </p>
      </section>
    </div>
  );
}
