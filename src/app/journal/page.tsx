import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { readJournalAtBuild } from '@/lib/journal/load.server';
import { parseDay } from '@/lib/published-date';
import { site } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('journal');
  return { title: t('title'), description: t('description') };
}

const LINK = 'rounded-sm text-accent underline underline-offset-4';

/** Journal des changements (012, FR-017), rendu au build depuis `data/corpus/journal.yaml`. */
export default async function JournalPage() {
  const t = await getTranslations('journal');
  const format = await getFormatter();

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
        <p className="text-lg text-fg-muted">{t('intro')}</p>
      </header>
      {readJournalAtBuild().map((entry) => (
        <section key={entry.version} className="flex flex-col gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">
            {t('version', { version: entry.version, date: format.dateTime(parseDay(entry.date), { day: 'numeric', month: 'long', year: 'numeric' }) })}
          </h2>
          <p>{entry.summary}</p>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            {entry.changes.map((change) => (
              <li key={`${change.kind}-${change.text}`} className="break-words">
                <span className="font-semibold">{t(`kind.${change.kind}`)}</span>
                {' : '}
                {change.text}
                {change.reports.map((n) => (
                  <span key={n}>
                    {' '}
                    <a href={`${site.repoUrl}/issues/${n}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                      {t('report', { number: String(n) })}
                      <span className="sr-only"> {t('newTab')}</span>
                    </a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
