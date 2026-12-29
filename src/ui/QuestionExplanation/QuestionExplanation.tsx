'use client';

import { useTranslations } from 'next-intl';
import { useId, useRef, useState, type ComponentType } from 'react';
import type { PublishedExplanation } from '@/core/dataset';
import { useExplanations, type ExplanationsData } from '@/lib/explanations/context';
import { Button } from '../Button';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from '../Dialog';
import { Notice } from '../Notice';
import type { ExplanationContentProps } from './ExplanationContent';

export type QuestionExplanationProps = {
  questionId: string;
  /** Énoncé tel que publié, repris en titre de la modale sans terme surligné. */
  statement: string;
  /** Le pied de la modale dit « Revenir à la question », ou « Fermer » dans les résultats. */
  place?: 'questionnaire' | 'results';
  /** Identifiant de l'énoncé affiché : distingue les liens quand la page en porte plusieurs. */
  describedBy?: string;
};

/** « En savoir plus sur cette question » (018) : rien si la question n'a pas d'explication publiée. */
export function QuestionExplanation(props: QuestionExplanationProps) {
  const explanations = useExplanations();
  if (!explanations?.questions.has(props.questionId)) return null;
  return <ExplanationLink {...props} load={explanations.load} />;
}

type State = { status: 'closed' | 'loading' | 'error' } | { status: 'ready'; explanation: PublishedExplanation; Content: ComponentType<ExplanationContentProps> };

function ExplanationLink({ questionId, statement, place = 'questionnaire', describedBy, load }: QuestionExplanationProps & Pick<ExplanationsData, 'load'>) {
  const t = useTranslations('ui.explanation');
  const tQuestionnaire = useTranslations('questionnaire');
  const tGlossary = useTranslations('glossary');
  const titleId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<State>({ status: 'closed' });

  // Le contenu et le code qui le dessine arrivent ensemble : un échec de l'un ou de l'autre a le même message.
  const start = async () => {
    setState({ status: 'loading' });
    try {
      const [file, { ExplanationContent }] = await Promise.all([load(), import('./ExplanationContent')]);
      const explanation = file.explanations.find((e) => e.question === questionId);
      setState(explanation ? { status: 'ready', explanation, Content: ExplanationContent } : { status: 'error' });
    } catch {
      setState({ status: 'error' });
    }
  };
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-describedby={describedBy}
        className="inline-flex min-h-touch items-center self-start rounded-sm text-left text-accent underline underline-offset-4"
        onClick={(event) => {
          // Safari ne donne pas le focus à un bouton cliqué : sans lui, il ne pourrait pas y revenir.
          event.currentTarget.focus({ preventScroll: true });
          setOpen(true);
          if (state.status !== 'ready') void start();
        }}
      >
        {t('open')}
      </button>
      {open ? (
        <Dialog open onClose={close} labelledBy={titleId} initialFocus={title}>
          <DialogHeader>
            <h2 id={titleId} ref={title} tabIndex={-1} className="min-w-0 self-center rounded-sm text-lg leading-tight font-semibold break-words">
              {statement}
            </h2>
            <button type="button" aria-label={tGlossary('close')} onClick={close} className="inline-flex size-touch shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-bg">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </DialogHeader>
          <DialogBody labelledBy={titleId}>
            {state.status === 'ready' ? (
              <state.Content explanation={state.explanation} statement={statement} />
            ) : state.status === 'error' ? (
              <div className="flex flex-col items-start gap-4">
                <Notice tone="warning" role="alert">
                  {t('error')}
                </Notice>
                <Button
                  variant="secondary"
                  onClick={() => {
                    // Le bouton disparaît pendant le chargement : le focus reste dans la modale.
                    title.current?.focus();
                    void start();
                  }}
                >
                  {tQuestionnaire('retry')}
                </Button>
              </div>
            ) : (
              <p role="status" className="text-fg-muted">
                {t('loading')}
              </p>
            )}
          </DialogBody>
          <DialogFooter>
            <Button onClick={close}>{place === 'results' ? tGlossary('close') : t('back')}</Button>
          </DialogFooter>
        </Dialog>
      ) : null}
    </>
  );
}
