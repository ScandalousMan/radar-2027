// Pré-remplissage du questionnaire depuis un état de résultats (point d'extension R14 de la 004 ;
// 005 : contracts/data-and-share.md § 4, data-model § 8 et § 9, R7).
// FR-028 et FR-010 de la 005 : « Modifier mes réponses » ; FR-032 : « Refaire le questionnaire
// avec les données actuelles ». Un nouveau résultat s'encode toujours avec la version courante
// (FR-038 de la 003) ; une réponse n'est reportée que vers une question de même identifiant.
import { MIN_PRIORITIES, normalizePriorities, selectionSize, selectQuestions, StateError, type Answer, type BankVersion, type ResultState, type Selection } from '@/core';
import { blockField, blockStart } from './reducer';
import { DRAFT_FORMAT } from './storage';
import type { Draft, QuestionnaireBank } from './types';

export type CarryResult = { readonly kind: 'draft'; readonly draft: Draft } | { readonly kind: 'choose-themes'; readonly preselected: readonly string[] };

/** Première question politique non répondue ; le bloc d'Exemplarité, facultatif, n'est jamais imposé (011). */
function firstUnanswered(answers: readonly Answer[]): number {
  const i = answers.indexOf('unanswered');
  return i === -1 ? 0 : i;
}

/** Brouillon identique à l'état (même version que la banque courante). */
export function draftFromResultState(state: ResultState, bank: QuestionnaireBank, now: string): Draft {
  if (state.bankVersion !== bank.version) throw new StateError('version-mismatch', `état ${state.bankVersion}, banque ${bank.version}`);
  const priorities = normalizePriorities(bank.bank, state.priorities);
  const answers = [...state.answers];
  const selection = selectQuestions(bank.bank, state.mode, priorities);
  if (selectionSize(selection) !== answers.length) throw new StateError('bad-answer-count');
  return { format: DRAFT_FORMAT, bankVersion: bank.version, mode: state.mode, priorities, answers, position: firstUnanswered(answers.slice(0, selection.items.length)), updatedAt: now, ...blockField(selection) };
}

/** Même brouillon, ouvert sur le bloc d'Exemplarité (011) : « Répondre aux questions d'Exemplarité » des résultats. */
export function draftOnBlock(state: ResultState, bank: QuestionnaireBank, now: string): Draft {
  const draft = draftFromResultState(state, bank, now);
  return draft.exemplarity ? { ...draft, position: blockStart(draft) } : draft;
}

/**
 * Report d'un état d'une version antérieure vers la version courante : sujets clés encore
 * présents, sélection recalculée, réponses reportées par identifiant de question. Moins de trois
 * sujets subsistants ⇒ choix des sujets, avec ceux qui restent présélectionnés.
 */
export function carryOver(state: ResultState, linkBank: BankVersion, current: QuestionnaireBank, now: string): CarryResult {
  if (state.bankVersion === current.version) return { kind: 'draft', draft: draftFromResultState(state, current, now) };
  const kept = state.priorities.filter((id) => current.bank.themeIndexById.has(id));
  if (kept.length < MIN_PRIORITIES) return { kind: 'choose-themes', preselected: kept.length === 0 ? [] : normalizePrioritiesLoose(current, kept) };
  const priorities = normalizePriorities(current.bank, kept);
  const previous = new Map<string, Answer>();
  // Réponses politiques et réponses du bloc (011), dans l'ordre de l'état.
  const idsOf = (s: Selection) => [...s.items.map((item) => item.question.id), ...s.exemplarity.map((q) => q.id)];
  idsOf(selectQuestions(linkBank, state.mode, state.priorities)).forEach((id, i) => previous.set(id, state.answers[i] ?? 'unanswered'));
  const selection = selectQuestions(current.bank, state.mode, priorities);
  const answers = idsOf(selection).map((id) => previous.get(id) ?? 'unanswered');
  return { kind: 'draft', draft: { format: DRAFT_FORMAT, bankVersion: current.version, mode: state.mode, priorities, answers, position: firstUnanswered(answers.slice(0, selection.items.length)), updatedAt: now, ...blockField(selection) } };
}

/** Ordre canonique d'une présélection incomplète (moins de trois sujets). */
function normalizePrioritiesLoose(current: QuestionnaireBank, ids: readonly string[]): string[] {
  return [...ids].sort((a, b) => current.bank.themeIndexById.get(a)! - current.bank.themeIndexById.get(b)!);
}

/** Vrai si un brouillon stocké diffère de celui qu'on s'apprête à écrire (position et date ignorées). */
export function needsConfirmation(stored: Draft | null, next: Draft): boolean {
  if (stored === null) return false;
  const same =
    stored.bankVersion === next.bankVersion &&
    stored.mode === next.mode &&
    stored.priorities.length === next.priorities.length &&
    stored.priorities.every((id, i) => id === next.priorities[i]) &&
    stored.answers.length === next.answers.length &&
    stored.answers.every((a, i) => a === next.answers[i]);
  return !same;
}
