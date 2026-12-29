// Liens « Signaler une erreur » (012, contracts/report-and-feedback.md § 2–4, R10).
// Fonction pure : elle ne reçoit que des données publiées, jamais le parcours du visiteur
// (réponses, sujets, scores, rangs, fragment).
import { site } from '@/lib/site';

export type ReportedPosition = {
  readonly questionId: string;
  readonly statement: string;
  readonly candidateId: string;
  readonly candidateName: string;
  readonly value: -2 | -1 | 0 | 1 | 2;
  /** Libellé affiché de la valeur. */
  readonly valueLabel: string;
  /** Sources affichées, date déjà formatée selon sa précision. */
  readonly sources: readonly { readonly url: string; readonly date: string }[];
  /** Version du jeu de données affiché. */
  readonly version: number;
};

/** Explication « En savoir plus » signalée (018, R12). */
export type ReportedExplanation = {
  readonly questionId: string;
  readonly statement: string;
  /** Date de vérification des sources, `AAAA-MM-JJ`. */
  readonly checkedAt: string;
};

/** Traducteur limité à `feedback.report` (compatible next-intl, client et serveur). */
export type ReportTexts = (
  key: 'title' | 'question' | 'statement' | 'candidate' | 'value' | 'sources' | 'version' | 'correction' | 'support' | 'explanationTitle' | 'checkedAt',
  values?: Record<string, string>,
) => string;

export type ReportLinks = { readonly github: string; readonly email: string };

const MAX_SOURCES = 3;
const MAX_LENGTH = 8000;

const query = (params: readonly (readonly [string, string])[]) => params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join('&');

function build(position: ReportedPosition, sources: ReportedPosition['sources'], t: ReportTexts): ReportLinks {
  const title = t('title', { candidate: position.candidateName, question: position.questionId });
  const candidate = `${position.candidateName} (${position.candidateId})`;
  const value = `${position.valueLabel} (${position.value > 0 ? '+' : ''}${position.value})`;
  const source = sources.map((s) => `${s.url} — ${s.date}`).join('\n');
  const version = String(position.version);

  const github = `${site.repoUrl}/issues/new?template=signalement-position.yml&${query([
    ['title', title],
    ['question', position.questionId],
    ['enonce', position.statement],
    ['candidat', candidate],
    ['valeur', value],
    ['source', source],
    ['version', version],
  ])}`;
  const body = [
    `${t('question')} ${position.questionId}`,
    `${t('statement')} ${position.statement}`,
    `${t('candidate')} ${candidate}`,
    `${t('value')} ${value}`,
    t('sources'),
    source,
    `${t('version')} ${version}`,
    '',
    t('correction'),
    '',
    t('support'),
  ].join('\n');
  const email = `mailto:${site.contactEmail}?${query([
    ['subject', title],
    ['body', body],
  ])}`;
  return { github, email };
}

export function buildReportUrl(position: ReportedPosition, t: ReportTexts): ReportLinks {
  let sources = position.sources.slice(0, MAX_SOURCES);
  let links = build(position, sources, t);
  while (sources.length > 1 && Math.max(links.github.length, links.email.length) >= MAX_LENGTH) {
    sources = sources.slice(0, -1);
    links = build(position, sources, t);
  }
  return links;
}

export function buildExplanationReportUrl({ questionId, statement, checkedAt }: ReportedExplanation, t: ReportTexts): ReportLinks {
  const title = t('explanationTitle', { question: questionId });
  const github = `${site.repoUrl}/issues/new?template=signalement-explication.yml&${query([
    ['title', title],
    ['question', questionId],
    ['enonce', statement],
    ['verification', checkedAt],
  ])}`;
  const body = [`${t('question')} ${questionId}`, `${t('statement')} ${statement}`, `${t('checkedAt')} ${checkedAt}`, '', t('correction'), '', t('support')].join('\n');
  const email = `mailto:${site.contactEmail}?${query([
    ['subject', title],
    ['body', body],
  ])}`;
  return { github, email };
}
