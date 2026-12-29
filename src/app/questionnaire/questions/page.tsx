'use client';
// Étape « questions » (FR-011 à FR-019, FR-025, R2, R7, R13) : une question à la fois,
// avancement automatique sur activation explicite, Précédent / Suivant, historique du
// navigateur, changement de sujets ou de mode après confirmation. 011 : les questions du bloc
// d'Exemplarité suivent les questions politiques, avec leur propre progression ; la dernière mène aux
// résultats, et le répondant peut s'arrêter à tout moment.
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { setOwnCompletion } from '@/lib/measure';
import { themesOf } from '@/lib/questionnaire/bank-view';
import { isChoiceValid, ROUTES } from '@/lib/questionnaire/guards';
import { useQuestionHistory } from '@/lib/questionnaire/history';
import { isCompleted, politicalCount, reduce } from '@/lib/questionnaire/reducer';
import { useQuestionnaire } from '@/lib/questionnaire/store';
import { resultHref as hrefOf } from '@/lib/questionnaire/summary';
import type { Draft, GivenAnswer } from '@/lib/questionnaire/types';
import { Button } from '@/ui/Button';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import type { LikertAnswer } from '@/ui/LikertChoice';
import { Notice } from '@/ui/Notice';
import { ProgressBar } from '@/ui/ProgressBar';
import { QuestionCard } from '@/ui/QuestionCard';
import { useStepGuard } from '../use-guard';

export default function QuestionsStep() {
  const { load, draft, choice, start } = useQuestionnaire();
  const allowed = useStepGuard('questions');

  // Choix complet sans brouillon à l'arrivée sur l'étape : démarrage implicite, une seule fois
  // (jamais après un `reset` demandé depuis cette page, qui la quitte aussitôt).
  const attempted = useRef(false);
  useEffect(() => {
    if (attempted.current || load.status !== 'ready') return;
    attempted.current = true;
    if (!draft && allowed && isChoiceValid(choice) && choice.mode) start();
  }, [load.status, draft, allowed, choice, start]);

  if (load.status !== 'ready' || !draft) return null;
  return <Questions draft={draft} />;
}

type ChangeTarget = 'themes' | 'mode';

function Questions({ draft }: { draft: Draft }) {
  const t = useTranslations('questionnaire');
  const router = useRouter();
  const { load, selection, storage, dispatch } = useQuestionnaire();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [change, setChange] = useState<ChangeTarget | null>(null);
  const { position } = draft;
  const political = politicalCount(draft);
  const inBlock = position >= political;
  const total = inBlock ? draft.answers.length - political : political;
  const rank = inBlock ? position - political : position;

  useQuestionHistory(
    position,
    useCallback((p: number) => dispatch({ type: 'goTo', position: p }), [dispatch]),
  );

  // Focus sur l'énoncé à chaque changement de question (FR-032).
  useEffect(() => {
    headingRef.current?.focus();
  }, [position]);

  if (load.status !== 'ready' || !selection) return null;
  const item = inBlock ? undefined : selection.items[position];
  const question = item?.question ?? selection.exemplarity[rank];
  if (!question) return null;
  const { bank } = load;
  const answer = draft.answers[position]!;
  const value: LikertAnswer = answer === 'unanswered' ? null : answer;
  const last = isCompleted(draft);
  const progress = t(inBlock ? 'exemplarity.progress' : 'questions.progress', { n: rank + 1, total });

  // Bloc d'Exemplarité : l'écran de fin a déjà été vu, on va droit aux résultats. Navigation côté
  // client : le relais de fin de parcours y survit (012, R6).
  const showResults = (from: Draft) => {
    setOwnCompletion();
    router.push(hrefOf(from, bank));
  };
  const advance = (from: Draft = draft) => {
    if (last && inBlock) showResults(from);
    else if (last) router.push(ROUTES.end);
    else dispatch({ type: 'next' });
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">{t('title')}</h1>
      {storage === 'unavailable' ? <Notice tone="info">{t('questions.storageUnavailable')}</Notice> : null}
      <ProgressBar value={rank + 1} total={total} label={progress} />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {progress}
      </p>
      <QuestionCard
        key={question.id}
        questionId={question.id}
        position={position}
        total={total}
        statement={question.text}
        themes={item ? themesOf(bank, item.question, draft.priorities) : [{ id: 'exemplarite', label: t('exemplarity.theme'), priority: false }]}
        value={value}
        headingRef={headingRef}
        hint={rank === 0 ? t(inBlock ? 'exemplarity.hint' : 'questions.hint') : undefined}
        onChange={(next) => {
          if (next !== null) dispatch({ type: 'answer', position, answer: next as GivenAnswer });
        }}
        onCommit={(next) => {
          const action = { type: 'answer', position, answer: next as GivenAnswer } as const;
          dispatch(action);
          // Le brouillon de ce rendu n'a pas encore la réponse : le lien des résultats la réclame.
          advance(reduce(draft, { ...action, now: draft.updatedAt }, { selection: null }) ?? draft);
        }}
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="secondary" disabled={rank === 0} onClick={() => dispatch({ type: 'previous' })}>
          {t('questions.previous')}
        </Button>
        <Button disabled={answer === 'unanswered'} onClick={() => advance()}>
          {last ? t(inBlock ? 'exemplarity.results' : 'questions.finish') : t('questions.next')}
        </Button>
      </div>
      <div className="flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:flex-wrap">
        {inBlock ? (
          last ? null : (
            <Button variant="ghost" size="sm" onClick={() => showResults(draft)}>
              {t('exemplarity.results')}
            </Button>
          )
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={() => setChange('themes')}>
              {t('questions.changeThemes')}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setChange('mode')}>
              {t('questions.changeMode')}
            </Button>
          </>
        )}
      </div>
      <ConfirmDialog
        open={change !== null}
        title={t('confirm.change.title')}
        description={t('confirm.change.description')}
        confirmLabel={t('confirm.change.confirm')}
        cancelLabel={t('confirm.cancel')}
        destructive
        onCancel={() => setChange(null)}
        onConfirm={() => {
          const target = change === 'mode' ? ROUTES.mode : ROUTES.themes;
          setChange(null);
          dispatch({ type: 'reset' });
          router.push(target);
        }}
      />
    </div>
  );
}
