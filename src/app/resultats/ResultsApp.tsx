'use client';
// Page de résultats côté client (contracts/routes-and-views.md, R1, R2, R5, R6, R7, R12, R13).
// FR-001 à FR-042 : le fragment est lu après montage (rien du résultat dans le HTML statique),
// le calcul suit le flux du cœur (`loadResults`), la fiche et la comparaison sont des vues de la
// même page portées par l'historique sans changer l'adresse.
import { useFormatter, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { TIGHT_RANKING_POINTS, type CandidateDetail, type ScaleValue } from '@/core';
import { loadDetail } from '@/lib/dataset-client';
import { buildReportUrl } from '@/lib/feedback/report';
import { verdictMailto, verdictStep, type Verdict } from '@/lib/feedback/verdict';
import { track, trackResults } from '@/lib/measure';
import { formatPublishedAt, parseDay, type DateParts } from '@/lib/published-date';
import { carryOver, draftFromResultState, draftOnBlock, needsConfirmation, type CarryResult } from '@/lib/questionnaire/from-result';
import { ROUTES } from '@/lib/questionnaire/guards';
import { setHandoff } from '@/lib/questionnaire/handoff';
import { readDraft, writeDraft } from '@/lib/questionnaire/storage';
import type { Draft } from '@/lib/questionnaire/types';
import { pushView, readView, replaceView } from '@/lib/results/history';
import { loadResults } from '@/lib/results/load';
import { crossView, placeSheet, placeView } from '@/lib/results/place';
import { initialPlaceSelection, placeSelectionReducer, refusalOf } from '@/lib/results/place-selection';
import { canShareNatively, copyLink, shareNatively } from '@/lib/results/share';
import { MAX_COMPARED, MIN_COMPARED, MIXED_RANGE, OTHERS_KEY, RANKING_RADAR_COUNT, type PageState, type PlaceAction, type PlaceSelection, type ReadyData, type ViewState } from '@/lib/results/types';
import { candidateSheet, comparisonDetail, comparisonView, differencesView, exemplarityView, radarView, resultsView } from '@/lib/results/view-model';
import { Button, buttonClassName } from '@/ui/Button';
import { CandidateDifferences } from '@/ui/CandidateDifferences';
import { CandidatePlace } from '@/ui/CandidatePlace';
import { ComparisonDetail } from '@/ui/ComparisonDetail';
import { ComparisonTable } from '@/ui/ComparisonTable';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { ExemplarityPanel } from '@/ui/ExemplarityPanel';
import { FairnessPrompt } from '@/ui/FairnessPrompt';
import { InsufficientList, UnrankedReason } from '@/ui/InsufficientList';
import { Notice } from '@/ui/Notice';
import { QuestionDetail } from '@/ui/QuestionDetail';
import { RadarChart } from '@/ui/RadarChart';
import { RankingList } from '@/ui/RankingList';
import { ResultsHeader } from '@/ui/ResultsHeader';
import { SharePanel } from '@/ui/SharePanel';
import { ThemeScoreList } from '@/ui/ThemeScoreList';
import { ResumePrompt } from '../ResumePrompt';

const METHODOLOGY = '/methodologie#calcul';
const RANKING: ViewState = { view: 'ranking' };
const POSITION_KEYS = { [-2]: 'minus2', [-1]: 'minus1', 0: 'zero', 1: 'plus1', 2: 'plus2' } as const;

type DetailState = { key: string; status: 'loading' | 'ready' | 'error'; detail: CandidateDetail | null };

const headingClass = 'rounded-sm text-3xl font-semibold tracking-tight outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';
const linkClass = 'rounded-sm text-accent underline underline-offset-4';
/** Bouton à libellé long dans un encart étroit : passe à la ligne (320 px, FR-038). */
const wrappingButton = buttonClassName({ size: 'sm' }).replace('whitespace-nowrap', 'whitespace-normal py-2 text-left');

/** Titre d'un sujet et question de la fiche : cibles du focus, placées un peu sous le bord de l'écran. */
const targetClass = 'scroll-mt-4 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

/** Vue valide pour ce résultat ; sinon le classement (data-model § 3). Un sujet inconnu est ignoré. */
function validView(view: ViewState, data: ReadyData): ViewState {
  const ids = new Set([...data.board.ranked, ...data.board.insufficient].map((s) => s.candidate.id));
  if (view.view === 'candidate') {
    if (!ids.has(view.candidateId)) return RANKING;
    return view.subjectId === undefined || data.bank.themeIndexById.has(view.subjectId) ? view : { view: 'candidate', candidateId: view.candidateId };
  }
  if (view.view === 'compare') return view.candidateIds.every((id) => ids.has(id)) ? view : RANKING;
  return view;
}

/** Place l'élément en haut de l'écran et lui donne le focus, sans toucher au fragment, qui porte les réponses. */
function goTo(element: HTMLElement | null): boolean {
  if (!element) return false;
  element.scrollIntoView({ block: 'start', behavior: 'instant' });
  element.focus({ preventScroll: true });
  return document.activeElement === element;
}

const subjectTitle = (subjectId: string) => document.querySelector<HTMLElement>(`[data-group="${subjectId}"] > h3`);

function Shell({ title, headingRef, children }: { title: string; headingRef?: RefObject<HTMLHeadingElement | null>; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
        {title}
      </h1>
      {children}
    </div>
  );
}

export function ResultsApp({ fetcher }: { fetcher?: typeof fetch }) {
  const t = useTranslations('results');
  const tQuestionnaire = useTranslations('questionnaire');
  const tReport = useTranslations('feedback.report');
  const tVerdict = useTranslations('feedback.verdict');
  const tFairness = useTranslations('ui.fairnessPrompt');
  const tPosition = useTranslations('ui.positionCard.value');
  const format = useFormatter();
  const router = useRouter();
  const [page, setPage] = useState<PageState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<ViewState>(RANKING);
  const [selected, setSelected] = useState<string[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const [detail, setDetail] = useState<DetailState | null>(null);
  /** Paire choisie dans « Ce qui sépare deux candidats » (017) : `null`, les deux premiers. */
  const [pair, setPair] = useState<readonly [string, string] | null>(null);
  /** Sources de tous les candidats demandées, à l'approche de cette section (017, R9). */
  const [allWanted, setAllWanted] = useState(false);
  /** Fichiers de détail de la comparaison et des écarts, par `version/candidat`. */
  const [loadedDetails, setLoadedDetails] = useState<Readonly<Record<string, DetailState>>>({});
  const [compareWanted, setCompareWanted] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<Draft | null>(null);
  const [storageNotice, setStorageNotice] = useState(false);
  /** Conservé ici : une fiche ou une comparaison ne doit pas reposer la question (012, FR-013). */
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  /** Choix de la section « place » (015, R12) : `null` tant que rien n'a été changé. Ni adresse, ni stockage. */
  const [placeChoice, setPlaceChoice] = useState<PlaceSelection | null>(null);
  /** Résumés ouverts sur téléphone (017) : gardés ici, car une fiche retire le classement de la page. */
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** Vue ouverte depuis le classement de cette page : « Retour » revient en arrière dans l'historique. */
  const pushedFromRanking = useRef(false);
  /** Dernière fiche ouverte, et le sujet touché : ils reprennent le focus au retour. */
  const lastOpened = useRef<{ candidateId: string; subjectId?: string } | null>(null);
  /** Défilement où la fiche a été placée sur un sujet, tant que les citations ne sont pas arrivées. */
  const placedAt = useRef<number | null>(null);
  const rankingScroll = useRef(0);
  const firstView = useRef(true);

  // Lecture du fragment après montage, puis à chaque modification manuelle du fragment.
  useEffect(() => {
    let cancelled = false;
    loadResults(window.location.hash, window.location.origin, fetcher).then((next) => {
      if (cancelled) return;
      setPage(next);
      if (next.status === 'ready') setView(validView(readView(window.history.state), next.data));
    });
    return () => {
      cancelled = true;
    };
  }, [fetcher, attempt]);

  useEffect(() => {
    const onHashChange = () => {
      replaceView(RANKING);
      setView(RANKING);
      setSelected([]);
      setDetail(null);
      setVerdict(null);
      setPlaceChoice(null);
      setExpanded(new Set());
      setPair(null);
      setAllWanted(false);
      lastOpened.current = null;
      setPage({ status: 'loading' });
      setAttempt((a) => a + 1);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const data = page.status === 'ready' ? page.data : null;

  // Mesure (012, R6, R7) : une fois par entrée d'historique, version du lien.
  useEffect(() => {
    if (data) trackResults({ mode: data.state.mode, version: data.bank.version });
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const onPopState = (event: PopStateEvent) => {
      pushedFromRanking.current = false;
      setView(validView(readView(event.state), data));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [data]);

  // Focus et défilement à chaque changement de vue (R12).
  useEffect(() => {
    if (!data) return;
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    if (view.view === 'ranking') {
      window.scrollTo(0, rankingScroll.current);
      const opened = lastOpened.current;
      const find = (selector: string) => document.querySelector<HTMLElement>(selector);
      // Un sujet masqué (fenêtre rétrécie entre-temps) ne prend pas le focus : on passe au suivant.
      const targets = [
        opened?.subjectId ? find(`li[data-candidate="${opened.candidateId}"] [data-open-subject="${opened.subjectId}"]`) : null,
        opened ? find(`[data-open-candidate="${opened.candidateId}"]`) : null,
        headingRef.current,
      ];
      for (const target of targets) {
        target?.focus({ preventScroll: true });
        if (target && document.activeElement === target) break;
      }
      return;
    }
    placedAt.current = null;
    if (view.view === 'candidate' && view.subjectId && goTo(subjectTitle(view.subjectId))) {
      placedAt.current = window.scrollY;
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus();
  }, [view, data]);

  // Fichier de détail chargé à l'ouverture d'une fiche, avec la version du lien (R5, FR-042).
  const detailKey = data && view.view === 'candidate' ? `${data.bank.version}/${view.candidateId}` : null;
  useEffect(() => {
    if (!data || view.view !== 'candidate' || !detailKey) return;
    // Tant que `detail.key` diffère de `detailKey`, la fiche affiche « chargement ».
    let cancelled = false;
    const done = (entry: Omit<DetailState, 'key'>) => {
      if (cancelled) return;
      // La personne a déjà fait défiler la fiche : on ne la déplace plus.
      if (placedAt.current !== null && Math.abs(window.scrollY - placedAt.current) > 1) placedAt.current = null;
      setDetail({ key: detailKey, ...entry });
    };
    loadDetail(data.bank.version, view.candidateId, fetcher).then(
      (value) => done({ status: 'ready', detail: value }),
      () => done({ status: 'error', detail: null }),
    );
    return () => {
      cancelled = true;
    };
    // `view.candidateId` est contenu dans `detailKey`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailKey, fetcher]);

  // Les citations allongent les questions placées au-dessus du sujet visé : la fiche y revient (017).
  const targetSubject = view.view === 'candidate' ? view.subjectId : undefined;
  useLayoutEffect(() => {
    if (!detail || detail.key !== detailKey || placedAt.current === null || !targetSubject) return;
    placedAt.current = null;
    subjectTitle(targetSubject)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [detail, detailKey, targetSubject]);

  const compareKey = data && view.view === 'compare' && compareWanted ? view.candidateIds.join(',') : null;
  useEffect(() => {
    if (!data || view.view !== 'compare' || !compareKey) return;
    let cancelled = false;
    for (const id of view.candidateIds) {
      const key = `${data.bank.version}/${id}`;
      const done = (entry: Omit<DetailState, 'key'>) => !cancelled && setLoadedDetails((all) => ({ ...all, [key]: { key, ...entry } }));
      // `loadDetail` garde en cache : un candidat déjà lu ne repart pas sur le réseau.
      loadDetail(data.bank.version, id, fetcher).then(
        (value) => done({ status: 'ready', detail: value }),
        () => done({ status: 'error', detail: null }),
      );
    }
    return () => {
      cancelled = true;
    };
    // `view.candidateIds` est contenu dans `compareKey`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareKey, fetcher]);

  /**
   * Citations et sources de **tous** les candidats, dans l'ordre du jeu (017, R9). Ne demander que
   * ceux de la paire écrirait les premiers candidats de la personne dans les journaux de l'hébergeur.
   * Les fichiers déjà lus ne repartent pas sur le réseau : un nouvel appel relance ceux en échec.
   */
  const loadAllDetails = useCallback(() => {
    if (!data) return;
    const { version, candidates } = data.bank;
    setAllWanted(true);
    setLoadedDetails((all) => Object.fromEntries(Object.entries(all).filter(([, entry]) => entry.status !== 'error')));
    for (const { id } of candidates) {
      const key = `${version}/${id}`;
      const done = (entry: Omit<DetailState, 'key'>) => setLoadedDetails((all) => ({ ...all, [key]: { key, ...entry } }));
      loadDetail(version, id, fetcher).then(
        (value) => done({ status: 'ready', detail: value }),
        () => done({ status: 'error', detail: null }),
      );
    }
  }, [data, fetcher]);

  const openView = useCallback((next: ViewState) => {
    if (next.view === 'candidate') lastOpened.current = next;
    rankingScroll.current = window.scrollY;
    pushedFromRanking.current = true;
    pushView(next);
    setView(next);
  }, []);

  const backToRanking = useCallback(() => {
    if (pushedFromRanking.current) {
      window.history.back();
      return;
    }
    replaceView(RANKING);
    setView(RANKING);
  }, []);

  const openSubject = useCallback((candidateId: string, subjectId: string) => openView({ view: 'candidate', candidateId, subjectId }), [openView]);
  const changeExpanded = useCallback((id: string, open: boolean) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const results = useMemo(() => (data ? resultsView(data) : null), [data]);
  const differences = useMemo(() => (data ? differencesView(data, pair) : null), [data, pair]);
  const nameOf = useCallback((id: string) => (data ? [...data.board.ranked, ...data.board.insufficient].find((s) => s.candidate.id === id)?.candidate.name ?? id : id), [data]);

  const toggleCompare = useCallback(
    (id: string) => {
      if (selected.includes(id)) {
        setAnnouncement(t('compare.removed', { name: nameOf(id) }));
        setSelected(selected.filter((x) => x !== id));
      } else if (selected.length >= MAX_COMPARED) {
        setAnnouncement(t('compare.limit'));
      } else {
        setAnnouncement(t('compare.added', { name: nameOf(id) }));
        setSelected([...selected, id]);
      }
    },
    [selected, nameOf, t],
  );

  // « Modifier mes réponses » et « Refaire le questionnaire » : même flux (R7, data-and-share § 4).
  const goToQuestionnaire = useCallback(
    (draft: Draft) => {
      if (!writeDraft(draft)) {
        setStorageNotice(true);
        setHandoff({ kind: 'draft', draft });
      }
      router.push(ROUTES.questions);
    },
    [router],
  );

  /** Écrit le brouillon et ouvre le questionnaire, après confirmation s'il en remplace un autre. */
  const openDraft = useCallback(
    (draft: Draft) => {
      if (needsConfirmation(readDraft(), draft)) setPendingDraft(draft);
      else goToQuestionnaire(draft);
    },
    [goToQuestionnaire],
  );

  const modify = useCallback(() => {
    if (!data) return;
    const now = new Date().toISOString();
    const result: CarryResult =
      data.state.bankVersion === data.currentBank.version ? { kind: 'draft', draft: draftFromResultState(data.state, data.currentBank, now) } : carryOver(data.state, data.bank, data.currentBank, now);
    if (result.kind === 'choose-themes') {
      setHandoff({ kind: 'preselection', priorities: result.preselected, mode: data.state.mode });
      router.push(ROUTES.themes);
      return;
    }
    openDraft(result.draft);
  }, [data, openDraft, router]);

  // 011 : la rubrique, `null` tant que la version courante n'a pas de bloc. Les questions du bloc ne
  // s'ouvrent que pour un lien de la version courante ; sinon, « Refaire le questionnaire ».
  const exemplarity = useMemo(() => (data ? exemplarityView(data) : null), [data]);
  const answerBlock = data && data.state.bankVersion === data.currentBank.version ? () => openDraft(draftOnBlock(data.state, data.currentBank, new Date().toISOString())) : undefined;

  // 015 : `null` en mode court, qui garde le radar des trois premiers (FR-001).
  // Section rendue juste après le classement, qu'elle ne doit pas retarder (FR-024, SC-006).
  const placeData = useDeferredValue(data, null);
  const place = useMemo(() => (placeData ? placeView(placeData) : null), [placeData]);
  const placeSelection = useMemo(() => placeChoice ?? (place ? initialPlaceSelection(place) : null), [place, placeChoice]);
  const placeRadar = useMemo(
    () => (placeData && place && placeSelection ? radarView(placeData, placeSelection.shown.map((s) => s.candidateId), placeSelection.shown.map((s) => s.slot)) : null),
    [placeData, place, placeSelection],
  );
  const placeCross = useMemo(() => (place && placeSelection && placeSelection.subjects.length > 0 ? crossView(place, placeSelection.subjects) : null), [place, placeSelection]);
  const blockedSubjects = useMemo(() => (place ? place.subjects.filter((s) => s.blocked).map((s) => s.key) : []), [place]);
  const changePlace = (action: PlaceAction) => {
    if (place) setPlaceChoice((current) => placeSelectionReducer(current ?? initialPlaceSelection(place), action, blockedSubjects));
  };

  const dateFormat = useCallback((date: Date, options: DateParts) => format.dateTime(date, options), [format]);
  const preview = useMemo(() => ({ title: t('meta.title'), description: t('meta.description') }), [t]);
  const share = useMemo(() => {
    if (!data) return null;
    const url = data.shareUrl;
    const shared = () => track('partage', { mode: data.state.mode, version: data.bank.version });
    return {
      url,
      onCopy: async () => {
        const outcome = await copyLink(url);
        if (outcome === 'copied') shared();
        return outcome;
      },
      nativeShare: canShareNatively()
        ? async () => {
            const outcome = await shareNatively({ title: preview.title, text: preview.description, url });
            if (outcome === 'shared') shared();
            return outcome;
          }
        : undefined,
    };
  }, [data, preview]);

  /** Citation, source et signalement d’une position : fiche et comparaison (012). */
  const positionExtras = (
    ready: ReadyData,
    published: CandidateDetail | null,
    state: DetailState['status'],
    candidate: { candidateId: string; name: string },
    q: { questionId: string; text: string; position: ScaleValue | null },
  ) => {
    const position = published?.positions[q.questionId];
    const src = position ? published!.sources[position.quoteSource] : undefined;
    const evidence = {
      quote: position?.quote ?? null,
      source: src ? { title: src.title, url: src.url, date: formatPublishedAt(src.publishedAt, dateFormat), ...(src.vote ? { vote: src.vote } : {}) } : null,
    };
    // Signalement : données publiées seulement, jamais la réponse ni le score.
    if (q.position === null || state === 'loading') return evidence;
    const sources = (position?.sources ?? []).flatMap((id) => {
      const source = published?.sources[id];
      return source ? [{ url: source.url, date: formatPublishedAt(source.publishedAt, dateFormat) }] : [];
    });
    const links = buildReportUrl(
      { questionId: q.questionId, statement: q.text, candidateId: candidate.candidateId, candidateName: candidate.name, value: q.position, valueLabel: tPosition(POSITION_KEYS[q.position]), sources, version: ready.bank.version },
      tReport,
    );
    return { ...evidence, reportHref: links.github, reportEmailHref: links.email };
  };

  /** Question comparée, avec la preuve de chaque position dès que son fichier est lu. */
  const withSources = <C extends { candidateId: string; name: string; position: ScaleValue | null }, Q extends { questionId: string; text: string; cells: readonly C[] }>(ready: ReadyData, q: Q & { cells: readonly C[] }) => ({
    ...q,
    cells: q.cells.map((cell) => {
      const loaded = loadedDetails[`${ready.bank.version}/${cell.candidateId}`];
      const detailState = loaded?.status ?? 'loading';
      return { ...cell, detailState, ...positionExtras(ready, loaded?.detail ?? null, detailState, cell, { questionId: q.questionId, text: q.text, position: cell.position }) };
    }),
  });

  // États sans résultat : aucun nom, pourcentage ni sujet clé (SC-005).
  if (page.status === 'loading') {
    return (
      <Shell title={t('title')}>
        <p role="status" className="text-fg-muted">
          {t('loading')}
        </p>
      </Shell>
    );
  }
  if (page.status === 'no-fragment') {
    return (
      <Shell title={t('empty.title')}>
        <p className="text-lg text-fg-muted">{t('empty.body')}</p>
        <ResumePrompt fetcher={fetcher} />
        <div>
          <Button href={ROUTES.themes}>{t('empty.start')}</Button>
        </div>
      </Shell>
    );
  }
  if (page.status === 'no-version') {
    return (
      <Shell title={t('title')}>
        <Notice tone="info">{tQuestionnaire('noVersion')}</Notice>
        <p>
          <a href={METHODOLOGY} className={linkClass}>
            {t('header.methodology')}
          </a>
        </p>
      </Shell>
    );
  }
  if (page.status === 'invalid') {
    return (
      <Shell title={t('title')}>
        <Notice tone="warning" role="alert" title={t('invalid.title')}>
          {t('invalid.body')}
        </Notice>
        <div>
          <Button href={ROUTES.themes}>{t('invalid.start')}</Button>
        </div>
      </Shell>
    );
  }
  if (page.status === 'unknown-version') {
    return (
      <Shell title={t('title')}>
        <Notice tone="info" title={t('unknownVersion.title')}>
          {t('unknownVersion.body')}
        </Notice>
        <div>
          <Button onClick={() => window.location.reload()}>{t('unknownVersion.reload')}</Button>
        </div>
      </Shell>
    );
  }
  if (page.status === 'error') {
    return (
      <Shell title={t('title')}>
        <Notice tone="warning" role="alert" title={t('error.title')}>
          {t('error.body')}
        </Notice>
        <div>
          <Button
            onClick={() => {
              setPage({ status: 'loading' });
              setAttempt((a) => a + 1);
            }}
          >
            {t('error.retry')}
          </Button>
        </div>
      </Shell>
    );
  }

  const ready = page.data;
  const announcer = (
    <p aria-live="polite" className="sr-only">
      {announcement}
    </p>
  );
  const confirm = (
    <>
      {storageNotice ? <Notice tone="warning">{t('modify.storageUnavailable')}</Notice> : null}
      <ConfirmDialog
        open={pendingDraft !== null}
        title={t('modify.confirm.title')}
        description={t('modify.confirm.description')}
        confirmLabel={t('modify.confirm.confirm')}
        cancelLabel={t('modify.confirm.cancel')}
        destructive
        onCancel={() => setPendingDraft(null)}
        onConfirm={() => {
          const draft = pendingDraft;
          setPendingDraft(null);
          if (draft) goToQuestionnaire(draft);
        }}
      />
    </>
  );
  const sharePanel = share ? (
    <section aria-labelledby="share-title" className="flex flex-col gap-3">
      <h2 id="share-title" className="text-xl font-semibold">
        {t('share.title')}
      </h2>
      <p className="text-sm text-fg-muted">{t('share.explain')}</p>
      <SharePanel url={share.url} preview={preview} onCopy={share.onCopy} nativeShare={share.nativeShare} />
    </section>
  ) : null;

  if (view.view === 'candidate') {
    const sheet = candidateSheet(ready, view.candidateId);
    if (sheet) {
      // Candidat absent de la version courante : aucun fait à jour, donc aucune rubrique.
      const facts = exemplarity?.candidates.filter((c) => c.candidateId === sheet.candidateId) ?? [];
      const radar = radarView(ready, [sheet.candidateId]);
      const detailForSheet = detail?.key === detailKey ? detail : null;
      const detailState = detailForSheet?.status ?? 'loading';
      const extrasOf = (q: { questionId: string; text: string; position: ScaleValue | null }) =>
        positionExtras(ready, detailForSheet?.detail ?? null, detailState, sheet, q);
      const inSelection = selected.includes(sheet.candidateId);
      return (
        <div className="flex flex-col gap-6">
          <div>
            <Button variant="ghost" size="sm" onClick={backToRanking}>
              {t('candidate.back')}
            </Button>
          </div>
          <header className="flex flex-col gap-2">
            <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
              {sheet.name}
            </h1>
            <p className="text-fg-muted">{sheet.party}</p>
            {sheet.withdrawn ? <p className="text-sm font-medium">{t('withdrawn')}</p> : null}
            {sheet.status === 'ranked' ? (
              <p className="text-lg">
                <span className="font-semibold">{t('candidate.rank', { rank: sheet.rank! })}</span>
                {sheet.tied ? (
                  <>
                    {' · '}
                    {t('ranking.tied')}
                  </>
                ) : null}
                {' · '}
                <span className="tabular-nums">{format.number(sheet.percent! / 100, { style: 'percent', maximumFractionDigits: 0 })}</span>
                {' · '}
                <span className="font-medium">{t(`band.${sheet.band!}`)}</span>
              </p>
            ) : (
              <p className="text-lg text-fg-muted">{t('candidate.insufficient')}</p>
            )}
            {sheet.reason ? <UnrankedReason reason={sheet.reason} /> : null}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" aria-pressed={inSelection} onClick={() => toggleCompare(sheet.candidateId)}>
                {inSelection ? t('candidate.compareRemove') : t('candidate.compare')}
              </Button>
              {selected.length >= MIN_COMPARED ? (
                <Button size="sm" onClick={() => openView({ view: 'compare', candidateIds: [...selected] })}>
                  {t('compare.action', { count: selected.length })}
                </Button>
              ) : null}
            </div>
            {announcer}
          </header>
          <section aria-labelledby="themes-title" className="flex flex-col gap-3">
            <h2 id="themes-title" className="text-xl font-semibold">
              {t('candidate.themes')}
            </h2>
            {radar ? <RadarChart axes={radar.axes} series={radar.series} /> : null}
            <ThemeScoreList label={t('candidate.themes')} rows={sheet.themes.map((row) => (row.key === OTHERS_KEY ? { ...row, subjects: sheet.others } : row))} />
          </section>
          {confirm}
          {exemplarity && facts.length > 0 ? <ExemplarityPanel {...exemplarity} mode="sheet" candidates={facts} onAnswerBlock={answerBlock} /> : null}
          <section aria-labelledby="questions-title" className="flex flex-col gap-4">
            <h2 id="questions-title" className="text-xl font-semibold">
              {t('candidate.questions')}
            </h2>
            {detailState === 'loading' ? (
              <p role="status" className="text-sm text-fg-muted">
                {t('candidate.detailLoading')}
              </p>
            ) : detailState === 'error' ? (
              <Notice tone="warning">{t('candidate.detailError')}</Notice>
            ) : null}
            {sheet.groups.length === 0 ? <p className="text-fg-muted">{t('candidate.noQuestions')}</p> : null}
            {sheet.groups.map((group) => (
              <section key={group.key} aria-label={group.label} className="flex flex-col gap-3" data-group={group.key}>
                <h3 tabIndex={-1} className={`text-lg font-semibold ${targetClass}`}>
                  {group.label}
                </h3>
                {group.questions.length > 0 ? (
                  <ul className="flex flex-col gap-3">
                    {group.questions.map((q) => (
                      <li key={q.questionId} data-question={q.questionId} tabIndex={-1} className={targetClass}>
                        <QuestionDetail questionId={q.questionId} text={q.text} themes={q.themeLabels} answer={q.answer} position={q.position} agreement={q.agreement} evidence={q.evidence} detailState={detailState} {...extrasOf(q)} />
                      </li>
                    ))}
                  </ul>
                ) : null}
                {group.alsoCounts.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    <p id={`also-${group.key}`} className="text-sm text-fg-muted">
                      {t('candidate.alsoCounts', { count: group.alsoCounts.length })}
                    </p>
                    <ul aria-labelledby={`also-${group.key}`} className="flex flex-col">
                      {group.alsoCounts.map((q) => (
                        <li key={q.questionId}>
                          {/* Jamais un lien « #… » : le fragment de l'adresse porte les réponses. */}
                          <button type="button" data-go-question={q.questionId} className="min-h-touch rounded-sm py-1 text-left text-sm break-words text-accent underline underline-offset-4" onClick={() => goTo(document.querySelector<HTMLElement>(`li[data-question="${q.questionId}"]`))}>
                            {q.text}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </section>
            ))}
          </section>
          {sheet.skipped.length > 0 ? (
            <section aria-labelledby="skipped-title" className="flex flex-col gap-3">
              <h2 id="skipped-title" className="text-xl font-semibold">
                {t('candidate.skipped')}
              </h2>
              <ul className="flex flex-col gap-3">
                {sheet.skipped.map((q) => (
                  <li key={q.questionId} data-question={q.questionId}>
                    <QuestionDetail questionId={q.questionId} text={q.text} themes={q.themeLabels} answer="skipped" position={q.position} agreement={null} evidence={q.evidence} detailState={detailState} {...extrasOf(q)} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {sheet.unansweredCount > 0 ? <p className="text-fg-muted">{t('candidate.unanswered', { count: sheet.unansweredCount })}</p> : null}
          <p>
            <a href={METHODOLOGY} className={linkClass}>
              {t('header.methodology')}
            </a>
          </p>
          <div>
            <Button variant="secondary" onClick={backToRanking}>
              {t('candidate.back')}
            </Button>
          </div>
        </div>
      );
    }
  }

  if (view.view === 'compare') {
    const comparison = comparisonView(ready, view.candidateIds);
    const radar = radarView(ready, view.candidateIds);
    const groups = comparisonDetail(ready, view.candidateIds).map((group) => ({
      ...group,
      questions: group.questions.map((q) => withSources(ready, q)),
    }));
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Button variant="ghost" size="sm" onClick={backToRanking}>
            {t('compare.back')}
          </Button>
        </div>
        <h1 ref={headingRef} tabIndex={-1} className={headingClass}>
          {t('compare.title')}
        </h1>
        {announcer}
        <section aria-labelledby="compare-themes-title" className="flex flex-col gap-4">
          <h2 id="compare-themes-title" className="text-xl font-semibold">
            {t('candidate.themes')}
          </h2>
          {radar ? <RadarChart axes={radar.axes} series={radar.series} /> : null}
          <ComparisonTable
            columns={comparison.columns.map((c) => ({ id: c.candidateId, name: c.name, slot: c.slot, global: c.global }))}
            rows={comparison.rows}
            onRemove={(id) => {
              const remaining = view.candidateIds.filter((x) => x !== id);
              setSelected(remaining);
              setAnnouncement(t('compare.removed', { name: nameOf(id) }));
              if (remaining.length >= MIN_COMPARED) {
                const next: ViewState = { view: 'compare', candidateIds: remaining };
                replaceView(next);
                setView(next);
              } else {
                backToRanking();
              }
            }}
          />
        </section>
        {groups.length > 0 ? (
          <section aria-labelledby="compare-detail-title" className="flex flex-col gap-3">
            <h2 id="compare-detail-title" className="text-xl font-semibold">
              {t('compare.detailTitle')}
            </h2>
            <p className="text-sm text-fg-muted">{t('compare.detailIntro')}</p>
            <ComparisonDetail groups={groups} onOpen={() => setCompareWanted(true)} />
          </section>
        ) : null}
        <p>
          <a href={METHODOLOGY} className={linkClass}>
            {t('header.methodology')}
          </a>
        </p>
        {sharePanel}
        <div>
          <Button variant="secondary" onClick={backToRanking}>
            {t('compare.back')}
          </Button>
        </div>
      </div>
    );
  }

  // Vue « classement ».
  if (!results) return null;
  const topIds = results.ranking.slice(0, RANKING_RADAR_COUNT).map((r) => r.candidateId);
  // Un seul état pour tous les fichiers : l'échec d'un candidat hors de la paire compte aussi (R9).
  const statuses = ready.bank.candidates.map((c) => loadedDetails[`${ready.bank.version}/${c.id}`]?.status ?? 'loading');
  const allDetails = !allWanted ? 'idle' : statuses.includes('loading') ? 'loading' : statuses.includes('error') ? 'error' : 'ready';
  const radar = ready.state.mode === 'short' && topIds.length > 0 ? radarView(ready, topIds) : null;
  return (
    <div className="flex flex-col gap-8">
      <ResultsHeader headingRef={headingRef} priorities={results.header.priorities} mode={results.header.mode} answered={results.header.answeredCount} total={results.header.totalCount} methodologyHref={METHODOLOGY} />
      {results.prior ? (
        <Notice tone="warning" title={t('prior.title')}>
          <div className="flex flex-col gap-3">
            <p>{t('prior.warning', { date: format.dateTime(parseDay(results.prior.publishedAt), { day: '2-digit', month: '2-digit', year: 'numeric' }) })}</p>
            {results.prior.withdrawnCount > 0 ? <p>{t('prior.withdrawn', { count: results.prior.withdrawnCount })}</p> : null}
            <div className="flex flex-col items-start gap-2">
              <button type="button" className={wrappingButton} onClick={modify}>
                {t('prior.redo')}
              </button>
              <a href={METHODOLOGY} className={linkClass}>
                {t('prior.methodology')}
              </a>
            </div>
          </div>
        </Notice>
      ) : null}
      {confirm}
      {results.tight || results.mixed ? (
        <Notice tone="info" title={t(results.tight ? 'tight.title' : 'mixed.title')} data-ranking-notice="">
          <div className="flex flex-col gap-2">
            {results.tight ? <p>{t('tight.body', { count: results.tight.count, points: TIGHT_RANKING_POINTS })}</p> : null}
            {results.mixed ? <p>{t('mixed.body', { count: results.mixed.count, ...MIXED_RANGE })}</p> : null}
          </div>
        </Notice>
      ) : null}
      <section aria-labelledby="ranking-title" className="flex flex-col gap-3">
        <h2 id="ranking-title" className="text-xl font-semibold">
          {t('ranking.title')}
        </h2>
        {results.noneRanked ? (
          <Notice tone="info" title={t('ranking.noneTitle')}>
            <div className="flex flex-col items-start gap-3">
              <p>{t('ranking.noneBody')}</p>
              <button type="button" className={wrappingButton} onClick={modify}>
                {t('ranking.answerMore')}
              </button>
            </div>
          </Notice>
        ) : (
          <RankingList
            rows={results.ranking.map((r) => ({ id: r.candidateId, name: r.name, rank: r.rank, tied: r.tied, percent: r.percent, band: r.band, withdrawn: r.withdrawn, summary: r.summary }))}
            selected={selected}
            maxSelected={MAX_COMPARED}
            onOpen={(id) => openView({ view: 'candidate', candidateId: id })}
            onToggleCompare={toggleCompare}
            expanded={expanded}
            onExpandedChange={changeExpanded}
            onOpenSubject={openSubject}
          />
        )}
      </section>
      <InsufficientList
        rows={results.insufficient.map((r) => ({ id: r.candidateId, name: r.name, reason: r.reason, coverage: r.coverage, withdrawn: r.withdrawn, summary: r.summary }))}
        selected={selected}
        maxSelected={MAX_COMPARED}
        onOpen={(id) => openView({ view: 'candidate', candidateId: id })}
        onToggleCompare={toggleCompare}
        expanded={expanded}
        onExpandedChange={changeExpanded}
        onOpenSubject={openSubject}
      />
      {differences ? (
        <CandidateDifferences
          options={differences.options}
          pair={differences.pair}
          onPairChange={setPair}
          questions={differences.questions.map((q) => withSources(ready, q))}
          state={differences.state}
          detailState={allDetails}
          onNear={loadAllDetails}
          onRetry={loadAllDetails}
        />
      ) : null}
      {radar ? (
        <section aria-labelledby="radar-title" className="flex flex-col gap-3">
          <h2 id="radar-title" className="text-xl font-semibold">
            {t('radar.rankingTitle', { count: radar.series.length })}
          </h2>
          <p className="text-sm text-fg-muted">{t('radar.rankingIntro')}</p>
          <RadarChart axes={radar.axes} series={radar.series} withTable />
        </section>
      ) : null}
      {place && placeSelection ? (
        <CandidatePlace view={place} selection={placeSelection} radar={placeRadar} cross={placeCross} refusalOf={(action) => refusalOf(placeSelection, action, blockedSubjects)} sheetOf={(id, axisKey) => placeSheet(place, id, placeSelection.subjects, axisKey)} onSelectionChange={changePlace} />
      ) : null}
      {exemplarity ? <ExemplarityPanel {...exemplarity} mode="results" onAnswerBlock={answerBlock} /> : null}
      <section aria-labelledby="compare-title" className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
        <h2 id="compare-title" className="text-xl font-semibold">
          {t('compare.title')}
        </h2>
        <p className="text-sm text-fg-muted">{t('compare.intro')}</p>
        <p className="text-sm font-medium">{t('compare.selected', { count: selected.length })}</p>
        {announcer}
        <div>
          <Button disabled={selected.length < MIN_COMPARED} data-compare-open="" onClick={() => openView({ view: 'compare', candidateIds: [...selected] })}>
            {t('compare.action', { count: selected.length })}
          </Button>
        </div>
      </section>
      {results.noneRanked ? null : (
        <FairnessPrompt
          defaultVerdict={verdict}
          onVerdict={(next) => {
            setVerdict(next);
            track(verdictStep(next), { mode: ready.state.mode, version: ready.bank.version });
          }}
          mailtoHref={(chosen) =>
            verdictMailto({ label: tFairness(chosen === 'oui' ? 'yes' : chosen === 'non' ? 'no' : 'partly'), mode: ready.state.mode, version: ready.bank.version }, tVerdict)
          }
        />
      )}
      {sharePanel}
      <div>
        <Button variant="secondary" onClick={modify}>
          {t('modify.action')}
        </Button>
      </div>
    </div>
  );
}
