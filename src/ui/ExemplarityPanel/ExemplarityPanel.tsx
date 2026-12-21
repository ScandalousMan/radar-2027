'use client';

import { useTranslations } from 'next-intl';
import { useId, type ReactNode } from 'react';
import { EX_CATEGORIES } from '@/core/dataset/types';
import type { CandidateExemplarityView, ExElementView, ExSourceView } from '@/lib/results/types';
import { Button } from '../Button';

export type ExemplarityPanelProps = {
  /** `results` : tous les candidats, repliables ; `sheet` : la fiche d'un seul. */
  mode: 'results' | 'sheet';
  /** Dans l'ordre reçu, alphabétique : le composant ne trie ni ne compte rien. */
  candidates: readonly CandidateExemplarityView[];
  requirements: readonly { readonly principle: string; readonly intensity: 1 | 2 }[];
  blockUnanswered: boolean;
  /** Lien d'une version antérieure : faits de la version courante. */
  currentFacts?: boolean;
  /** Ouvre les questions du bloc ; absent si le lien n'est pas de la version courante. */
  onAnswerBlock?: () => void;
  className?: string;
};

const SEPARATOR = '\u00a0: ';

function SourceLink({ source, children }: { source: ExSourceView; children?: ReactNode }) {
  const t = useTranslations('ui.exemplarityPanel');
  return (
    <>
      <a href={source.url} target="_blank" rel="noopener noreferrer" className="rounded-sm text-accent underline underline-offset-4">
        {source.title}
        <span className="sr-only"> {t('newTab')}</span>
      </a>
      {' · '}
      {source.date}
      {children}
    </>
  );
}

/** Mention obligatoire de toute procédure en cours, partout où elle est citée (SC-004). */
function Presumption() {
  return <strong className="font-semibold">{useTranslations('ui.exemplarityPanel')('presumption')}</strong>;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 break-words">
      <dt className="inline text-fg-muted">
        {label}
        {SEPARATOR}
      </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

function Element({ element: e }: { element: ExElementView }) {
  const t = useTranslations('ui.exemplarityPanel');
  return (
    <li data-element={e.id} className="flex min-w-0 flex-col gap-2 rounded-md border border-border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 font-medium break-words">{e.qualification}</p>
        <span data-strength={e.strength} className="inline-flex rounded-full border border-border px-2.5 py-1 text-xs font-medium text-fg-muted">
          {t(`strength.${e.strength}`)}
        </span>
      </div>
      {e.category === 'procedure_en_cours' ? (
        <p>
          <Presumption />
        </p>
      ) : null}
      {e.support ? (
        <figure className="flex flex-col gap-1">
          <figcaption className="text-sm text-fg-muted">{t('quote', { date: e.support.date })}</figcaption>
          <blockquote className="border-l-4 border-border pl-3 text-sm break-words italic">{e.support.quote}</blockquote>
          <p className="text-sm break-words">
            <SourceLink source={e.support.source} />
          </p>
        </figure>
      ) : null}
      <dl className="flex flex-col gap-1 text-sm">
        {e.support ? (
          <>
            <Field label={t('field.supported')}>{e.support.supported.name}</Field>
            <Field label={t('field.conviction')}>{[e.support.supported.qualification, e.support.supported.court, e.support.supported.date].join(', ')}</Field>
          </>
        ) : (
          <>
            {e.stage ? <Field label={t('field.stage')}>{t(`stage.${e.stage}`)}</Field> : null}
            <Field label={t('field.court')}>{e.court}</Field>
            <Field label={t('field.date')}>{e.date}</Field>
          </>
        )}
        {e.announcement ? <Field label={t('field.announcement')}>{t(`announcement.${e.announcement.by}`, { date: e.announcement.date })}</Field> : null}
        {e.sentence ? <Field label={t('field.sentence')}>{e.sentence}</Field> : null}
        <Field label={t('field.domain')}>{t(`domain.${e.domain}`)}</Field>
      </dl>
      <div className="flex flex-col gap-1 text-sm">
        <p className="text-fg-muted">{t('field.sources')}</p>
        <ul className="flex flex-col gap-1">
          {e.sources.map((s) => (
            <li key={s.url} className="break-words">
              <SourceLink source={s}>
                {' · '}
                <span className="text-fg-muted">{t(`nature.${s.nature}`)}</span>
              </SourceLink>
            </li>
          ))}
        </ul>
        <p className="text-fg-muted">
          {t('field.verifiedAt')} {e.verifiedAt}
        </p>
      </div>
    </li>
  );
}

function Facts({ candidate: c, requirements, heading: Heading, subheading: Subheading }: { candidate: CandidateExemplarityView; requirements: ExemplarityPanelProps['requirements']; heading: 'h3' | 'h4'; subheading: 'h4' | 'h5' }) {
  const t = useTranslations('ui.exemplarityPanel');
  const byId = new Map(c.elements.map((e) => [e.id, e]));
  return (
    <div className="flex min-w-0 flex-col gap-4">
      {requirements.length > 0 ? (
        <section className="flex flex-col gap-2">
          <Heading className="font-semibold">{t('requirementsTitle')}</Heading>
          <ul className="flex flex-col gap-3">
            {requirements.map((r, i) => (
              <li key={r.principle} data-requirement={i} className="flex flex-col gap-1 text-sm break-words">
                <p>{t('requirement', { intensity: String(r.intensity), principle: r.principle })}</p>
                {c.matches[i]!.length === 0 ? (
                  <p className="text-fg-muted">{t('noMatch')}</p>
                ) : (
                  <ul className="flex list-disc flex-col gap-1 pl-5">
                    {c.matches[i]!.map((id) => {
                      const e = byId.get(id)!;
                      return (
                        <li key={id} data-match={id}>
                          {t(`category.${e.category}`)}
                          {SEPARATOR}
                          {[e.qualification, e.date].join(', ').concat('.')}
                          {e.category === 'procedure_en_cours' ? (
                            <>
                              {' '}
                              <Presumption />
                            </>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="flex flex-col gap-3">
        <Heading className="font-semibold">{t('factsTitle')}</Heading>
        {EX_CATEGORIES.map((category) => {
          const own = c.elements.filter((e) => e.category === category);
          return own.length === 0 ? null : (
            <div key={category} data-category={category} className="flex flex-col gap-2">
              <Subheading className="text-sm font-medium">{t(`category.${category}`)}</Subheading>
              <ul className="flex flex-col gap-3">
                {own.map((e) => (
                  <Element key={e.id} element={e} />
                ))}
              </ul>
            </div>
          );
        })}
        <p className="text-sm text-fg-muted">{t('checkedAt', { date: c.checkedAt })}</p>
      </section>
    </div>
  );
}

/**
 * Rubrique Exemplarité (011, FR-013, FR-014) : faits judiciaires attestés, rapprochés des exigences du
 * répondant critère par critère. Aucun total, aucune note, aucune couleur d'alerte.
 */
export function ExemplarityPanel({ mode, candidates, requirements, blockUnanswered, currentFacts = false, onAnswerBlock, className = '' }: ExemplarityPanelProps) {
  const t = useTranslations('ui.exemplarityPanel');
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} data-exemplarity={mode} className={['flex flex-col gap-4', className].filter(Boolean).join(' ')}>
      <div className="flex flex-col gap-2">
        <h2 id={titleId} className="text-xl font-semibold">
          {t('title')}
        </h2>
        <p>{t('outsideScore')}</p>
        {currentFacts ? <p className="text-sm">{t('currentFacts')}</p> : null}
        {mode === 'results' ? <p className="text-sm text-fg-muted">{t('order')}</p> : null}
        {!blockUnanswered && requirements.length === 0 ? <p className="text-sm text-fg-muted">{t('noRequirement')}</p> : null}
      </div>
      {onAnswerBlock ? (
        <div className="flex flex-col items-start gap-2">
          {blockUnanswered ? <p className="text-sm text-fg-muted">{t('invite')}</p> : null}
          <Button variant="secondary" size="sm" className="h-auto! py-2 text-left whitespace-normal!" onClick={onAnswerBlock}>
            {t(blockUnanswered ? 'answer' : 'edit')}
          </Button>
        </div>
      ) : null}
      {mode === 'sheet' ? (
        candidates.map((c) => (c.elements.length === 0 ? <p key={c.candidateId}>{t('none', { date: c.checkedAt })}</p> : <Facts key={c.candidateId} candidate={c} requirements={requirements} heading="h3" subheading="h4" />))
      ) : (
        <ul className="flex flex-col gap-3">
          {candidates.map((c) => (
            <li key={c.candidateId} data-candidate-facts={c.candidateId} className="min-w-0 rounded-md border border-border bg-surface">
              {c.elements.length === 0 ? (
                <div className="flex flex-col gap-1 p-3">
                  <h3 className="font-medium break-words">{c.name}</h3>
                  <p className="text-sm">{t('none', { date: c.checkedAt })}</p>
                </div>
              ) : (
                <details>
                  <summary className="min-h-touch cursor-pointer p-3">
                    <h3 className="inline font-medium break-words">{c.name}</h3>
                  </summary>
                  <div className="border-t border-border p-3">
                    <Facts candidate={c} requirements={requirements} heading="h4" subheading="h5" />
                  </div>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
