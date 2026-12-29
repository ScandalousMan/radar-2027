'use client';

import { useFormatter, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { citedInfographicSources, type ExplanationFact, type ExplanationOpinion, type ExplanationSource, type PublishedExplanation } from '@/core/dataset';
import { buildExplanationReportUrl } from '@/lib/feedback/report';
import { formatPublishedAt, parseDay, type DateParts } from '@/lib/published-date';
import { Button } from '../Button';
import { Infographic } from '../Infographic';

export type ExplanationContentProps = { explanation: PublishedExplanation; statement: string };

const H3 = 'leading-tight font-semibold';

/**
 * Contenu d'une explication (018, contracts/ui-et-textes.md). Chargé avec les infographies à la
 * première ouverture : rien n'alourdit la page de ceux qui n'ouvrent pas.
 */
export function ExplanationContent({ explanation: e, statement }: ExplanationContentProps) {
  const t = useTranslations('ui.explanation');
  return (
    <div className="@container flex flex-col gap-5">
      {e.infographic ? <Infographic infographic={e.infographic} sources={e.sources} /> : null}
      {e.situation ? (
        <section className="flex flex-col gap-1">
          <h3 className={H3}>{t('situation')}</h3>
          <p>{e.situation.text}</p>
        </section>
      ) : null}
      <div className="grid gap-3 @lg:grid-cols-2">
        <Opinion title={t('disagree')} text={e.disagree.text} />
        <Opinion title={t('agree')} text={e.agree.text} />
      </div>
      <section className="flex flex-col gap-1">
        <h3 className={H3}>{t('openPoints')}</h3>
        <p>{e.open}</p>
        {e.skipReminder ? <p>{t('skip')}</p> : null}
      </section>
      <Sources explanation={e} statement={statement} />
    </div>
  );
}

/** Un avis : le même composant pour les deux, sans couleur qui les distingue (FR-003). */
function Opinion({ title, text }: { title: string; text: string }) {
  return (
    <section data-opinion="" className="flex flex-col gap-1 rounded-md border border-border p-3">
      <h3 className={H3}>{title}</h3>
      <p>{text}</p>
    </section>
  );
}

/** Source de chaque élément, faits admis et débattus, date de vérification et signalement, repliés au départ. */
function Sources({ explanation: e, statement }: ExplanationContentProps) {
  const t = useTranslations('ui.explanation');
  const tDetail = useTranslations('ui.questionDetail');
  const tReport = useTranslations('feedback.report');
  const format = useFormatter();
  const cited = e.infographic ? citedInfographicSources(e.infographic) : [];
  const report = buildExplanationReportUrl({ questionId: e.question, statement, checkedAt: e.checkedAt }, tReport);
  const opinion = (title: string, { sources, facts = [] }: ExplanationOpinion) => (
    <Group title={title}>
      {sources.map((s, i) => (
        <li key={i}>
          <SourceLine sources={e.sources} {...s} />
        </li>
      ))}
      {facts.map((fact, i) => (
        <Fact key={`f${i}`} fact={fact} sources={e.sources} />
      ))}
    </Group>
  );
  const facts = (title: string, list: readonly ExplanationFact[]) =>
    list.length > 0 ? (
      <Group title={title}>
        {list.map((fact, i) => (
          <Fact key={i} fact={fact} sources={e.sources} />
        ))}
      </Group>
    ) : null;
  return (
    <details className="rounded-md border border-border">
      <summary className="min-h-touch cursor-pointer p-3 font-medium">{t('sources')}</summary>
      <div className="flex flex-col gap-4 border-t border-border p-3 text-sm">
        {e.situation ? (
          <Group title={t('situation')}>
            <Fact fact={{ ...e.situation, text: '' }} sources={e.sources} />
          </Group>
        ) : null}
        {e.infographic && cited.length > 0 ? (
          <Group title={e.infographic.title}>
            {cited.map(({ source, pages }) => (
              <li key={source}>
                <SourceLine sources={e.sources} source={source} page={pages.length > 0 ? format.list(pages) : undefined} />
              </li>
            ))}
          </Group>
        ) : null}
        {opinion(t('disagree'), e.disagree)}
        {opinion(t('agree'), e.agree)}
        {facts(t('agreed'), e.agreed)}
        {facts(t('debated'), e.debated)}
        <p className="text-fg-muted">{t('checkedAt', { date: format.dateTime(parseDay(e.checkedAt), { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" size="sm" href={report.github} target="_blank" rel="noopener noreferrer">
            {tDetail('report')}
            <span className="sr-only"> {tDetail('newTab')}</span>
          </Button>
          <Button variant="ghost" size="sm" href={report.email} aria-label={tDetail('reportEmailLabel')}>
            {tDetail('reportEmail')}
          </Button>
        </div>
      </div>
    </details>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-1">
      <h4 className="font-semibold break-words">{title}</h4>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

/** Un fait, son périmètre et son année s'il porte un chiffre, puis son document. */
function Fact({ fact, sources }: { fact: ExplanationFact; sources: readonly ExplanationSource[] }) {
  const context = [fact.scope, fact.year].filter((v) => v !== undefined).join(', ');
  return (
    <li>
      {fact.text ? <p className="break-words">{fact.text}</p> : null}
      {context ? <p className="text-fg-muted">{context}</p> : null}
      <SourceLine sources={sources} source={fact.source} page={fact.page} />
    </li>
  );
}

const PRECISION = { 4: 'year', 7: 'month', 10: 'day' } as const;

/** Document cité : titre en lien, organisme, date de publication, page. */
function SourceLine({ sources, source, page }: { sources: readonly ExplanationSource[]; source: string; page?: string }) {
  const t = useTranslations('ui.explanation');
  const tDetail = useTranslations('ui.questionDetail');
  const format = useFormatter();
  const found = sources.find((s) => s.id === source);
  if (!found) return null;
  const { publisher, publishedAt: date, title, url } = found;
  const published = formatPublishedAt({ date, precision: PRECISION[date.length as keyof typeof PRECISION] }, (d: Date, o: DateParts) => format.dateTime(d, o));
  const rest = ['', publisher, published, ...(page ? [t('page', { page })] : [])].join(', ');
  return (
    <p className="break-words">
      <a href={url} target="_blank" rel="noopener noreferrer" className="rounded-sm text-accent underline underline-offset-4">
        {title}
        <span className="sr-only"> {tDetail('newTab')}</span>
      </a>
      {rest}
    </p>
  );
}
