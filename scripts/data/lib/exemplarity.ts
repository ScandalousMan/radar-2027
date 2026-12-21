// Interprétation des éléments et questions d'Exemplarité (011), partagée par les règles, la relecture
// et la publication.
import { EXEMPLARITY_THEME_ID, MIN_EXEMPLARITY_QUESTIONS } from '@/core/dataset';
import type { Corpus, ExElement, ExemplarityQuestion, ExemplarityTheme, Journal, Research } from './schema';
import { sha256 } from './text';

export function allElements(corpus: Corpus) {
  return [...corpus.exemplarity.elements].flatMap(([file, list]) => list.map((element) => ({ file, element })));
}

/** Identifiants des thèmes du corpus, politiques et Exemplarité. */
export function allThemeIds(corpus: Corpus): Set<string> {
  return new Set([...corpus.themes, ...corpus.exemplarity.themes].map((t) => t.id));
}

/** Toutes les sources qu'un élément cite, avec le champ qui les cite. */
export function elementSourceRefs(e: ExElement): { where: string; source: string }[] {
  return [
    ...e.sources.map((s) => ({ where: 'sources', source: s.source })),
    ...(e.officialAnnouncement ? [{ where: 'officialAnnouncement.source', source: e.officialAnnouncement.source }] : []),
    ...(e.support ? [{ where: 'support.quoteSource', source: e.support.quoteSource }, { where: 'support.supported.source', source: e.support.supported.source }] : []),
  ];
}

/**
 * Empreinte de ce que la relecture valide : tous les faits affirmés, donc tout sauf les champs de
 * relecture, d'auteur, d'historique et `verifiedAt` (une revérification sans changement ne
 * redemande pas de relecture ; un changement de stade, de peine ou d'issue, si).
 */
export function elementHash(e: ExElement): string {
  const facts = {
    id: e.id,
    candidate: e.candidate,
    category: e.category,
    stage: e.stage ?? null,
    outcome: e.outcome ?? null,
    domain: e.domain,
    qualification: e.qualification,
    court: e.court,
    date: [e.date.date, e.date.precision],
    sentence: e.sentence ?? null,
    officialAnnouncement: e.officialAnnouncement ? [e.officialAnnouncement.by, e.officialAnnouncement.at, e.officialAnnouncement.source, e.officialAnnouncement.quote ?? null] : null,
    support: e.support
      ? [e.support.quote, e.support.quoteSource, e.support.at, e.support.supported.name, e.support.supported.qualification, e.support.supported.court, e.support.supported.date.date, e.support.supported.date.precision, e.support.supported.source]
      : null,
    sources: e.sources.map((s) => `${s.source}|${s.nature}`).sort(),
  };
  return sha256(JSON.stringify(facts));
}

/** Un élément est publiable s'il est relu et non clos (FR-012). */
export function isPublishable(e: ExElement): boolean {
  return e.status === 'reviewed' && e.outcome === undefined;
}

export function publishableElements(corpus: Corpus, candidate: string): ExElement[] {
  return allElements(corpus)
    .map(({ element }) => element)
    .filter((e) => e.candidate === candidate && isPublishable(e));
}

/**
 * Bloc à publier : thème `exemplarite` actif avec au moins 6 questions actives, sinon `null`
 * (publication en règles 4, sans bloc).
 */
export function publishableBlock(corpus: Corpus): { theme: ExemplarityTheme; questions: ExemplarityQuestion[] } | null {
  const theme = corpus.exemplarity.themes.find((t) => t.id === EXEMPLARITY_THEME_ID && t.status === 'active');
  const questions = corpus.exemplarity.questions.filter((q) => q.status === 'active');
  return theme && questions.length >= MIN_EXEMPLARITY_QUESTIONS ? { theme, questions } : null;
}

/** Journal d'Exemplarité d'un candidat (data-model § 9) : ce seul thème et cette seule personnalité. */
export function isExemplarityJournal(j: Journal, candidate: string): boolean {
  return j.scope.themes.length === 1 && j.scope.themes[0] === EXEMPLARITY_THEME_ID && j.scope.personalities.length === 1 && j.scope.personalities[0] === candidate;
}

/** Date de fin du journal d'Exemplarité terminé le plus récent d'un candidat, ou `null`. */
export function lastExemplaritySearch(research: Research | undefined, candidate: string): string | null {
  let last: string | null = null;
  for (const j of research?.journals.values() ?? []) {
    if (j.state !== 'completed' || !j.completedAt || !isExemplarityJournal(j, candidate)) continue;
    if (last === null || j.completedAt > last) last = j.completedAt;
  }
  return last;
}
