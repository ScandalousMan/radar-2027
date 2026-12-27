'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useId, useRef } from 'react';
import { Button } from '../Button';
import { ComparisonQuestion, type ComparisonQuestionView } from '../ComparisonQuestion';
import { Notice } from '../Notice';

export type CandidateDifferencesProps = {
  /** Candidats classés, dans l'ordre du classement. */
  options: readonly { id: string; name: string }[];
  pair: readonly [string, string];
  onPairChange: (pair: readonly [string, string]) => void;
  questions: readonly ComparisonQuestionView[];
  state: 'gaps' | 'same' | 'nothing-shared';
  /**
   * Fichiers de **tous** les candidats, jamais ceux de la paire seulement : un échec signalé pour
   * la paire seule laisserait deviner, au rechargement, les candidats comparés (research.md R9).
   */
  detailState: 'idle' | 'loading' | 'ready' | 'error';
  /** La section approche de l'écran : appelé une seule fois. */
  onNear: () => void;
  onRetry: () => void;
  className?: string;
};

/** Distance à laquelle les sources commencent à se charger. */
const NEAR_MARGIN = '400px';

const selectClass =
  'min-h-touch w-full min-w-0 rounded-md border border-border bg-surface px-3 text-fg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** Questions où deux candidats classés ont les positions les plus éloignées (017, FR-008, FR-009). */
export function CandidateDifferences({ options, pair, onPairChange, questions, state, detailState, onNear, onRetry, className = '' }: CandidateDifferencesProps) {
  const t = useTranslations('results.differences');
  const tCandidate = useTranslations('results.candidate');
  const id = useId();
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const latestNear = useRef(onNear);
  const called = useRef(false);
  useEffect(() => {
    latestNear.current = onNear;
  });

  useEffect(() => {
    if (called.current) return;
    const near = () => {
      if (called.current) return;
      called.current = true;
      latestNear.current();
    };
    if (typeof IntersectionObserver !== 'function' || !section.current) {
      near();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        near();
      },
      { rootMargin: NEAR_MARGIN },
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const nameOf = (candidateId: string) => options.find((o) => o.id === candidateId)?.name ?? candidateId;
  const names = { a: nameOf(pair[0]), b: nameOf(pair[1]) };
  /** Choisir le candidat déjà présent dans l'autre liste échange les deux. */
  const choose = (place: 0 | 1, chosen: string) => {
    const other = pair[1 - place]!;
    const kept = chosen === other ? pair[place] : other;
    onPairChange(place === 0 ? [chosen, kept] : [kept, chosen]);
  };

  return (
    <section ref={section} aria-labelledby={`${id}-title`} data-differences="" className={['flex flex-col gap-4', className].filter(Boolean).join(' ')}>
      {/* Un échange modifie aussi l'autre liste : le titre l'annonce. */}
      <div aria-live="polite">
        <h2 ref={title} id={`${id}-title`} tabIndex={-1} className="rounded-sm text-xl font-semibold break-words outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          {t('title', names)}
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {([0, 1] as const).map((place) => (
          <div key={place} className="flex min-w-0 flex-col gap-1">
            <label htmlFor={`${id}-${place}`} className="text-sm font-medium">
              {t(place === 0 ? 'first' : 'second')}
            </label>
            <select id={`${id}-${place}`} className={selectClass} value={pair[place]} onChange={(event) => choose(place, event.target.value)}>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {state === 'gaps' ? (
        <>
          <p className="text-sm text-fg-muted">{t('intro', { count: questions.length })}</p>
          {detailState === 'loading' ? (
            <p role="status" className="text-sm text-fg-muted">
              {tCandidate('detailLoading')}
            </p>
          ) : detailState === 'error' ? (
            <Notice tone="warning">
              <div className="flex flex-col items-start gap-2">
                <p>{t('error')}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    // Le bouton disparaît pendant le chargement : le focus reste dans la section.
                    title.current?.focus();
                    onRetry();
                  }}
                >
                  {tCandidate('detailRetry')}
                </Button>
              </div>
            </Notice>
          ) : null}
          <ol className="flex flex-col gap-4">
            {questions.map(({ questionId, ...question }) => (
              <li key={questionId} data-question={questionId} className="rounded-md border border-border bg-surface p-3">
                <ComparisonQuestion {...question} />
              </li>
            ))}
          </ol>
        </>
      ) : (
        <p>{t(state === 'same' ? 'same' : 'nothingShared', names)}</p>
      )}
    </section>
  );
}
