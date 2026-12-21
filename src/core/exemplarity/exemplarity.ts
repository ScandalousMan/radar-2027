// Confrontation des exigences du répondant aux faits publiés (011 FR-010, FR-014, research.md R12).
// Correspondance mécanique par critère : ni total, ni note, ni rang, et aucun lien avec le score.
// Les candidats sont en ordre alphabétique, jamais dans l'ordre du classement politique.
import type { BankExemplarityQuestion, BankVersion } from '../bank';
import type { PublishedExElement } from '../dataset';
import { selectionSize, type Selection } from '../selection';
import { StateError, type Answer } from '../types';

export type Strength = 'forte' | 'faible';

/** Exigence exprimée par le répondant ; intensité 1 = importante, 2 = très importante. */
export type Requirement = { readonly question: BankExemplarityQuestion; readonly intensity: 1 | 2 };

export type CandidateExemplarity = {
  readonly candidateId: string;
  /** Date de la dernière recherche documentée pour ce candidat. */
  readonly checkedAt: string;
  readonly elements: readonly (PublishedExElement & { readonly strength: Strength })[];
  /** Une entrée par exigence exprimée, dans l'ordre du bloc ; `elementIds` peut être vide. */
  readonly matches: readonly { readonly requirement: Requirement; readonly elementIds: readonly string[] }[];
};

export type ExemplarityReport = {
  /** Ordre alphabétique des noms (collation `fr`). */
  readonly candidates: readonly CandidateExemplarity[];
  readonly requirements: readonly Requirement[];
  /** Vrai si le bloc ne contient aucune réponse numérique. */
  readonly blockUnanswered: boolean;
};

/** Force d'un élément, dérivée de sa catégorie et jamais saisie (FR-010). */
export function strengthOf(element: Pick<PublishedExElement, 'category'>): Strength {
  return element.category === 'condamnation_definitive' ? 'forte' : 'faible';
}

/**
 * Exigence exprimée par une réponse : accord avec une question `+`, désaccord avec une question `-`.
 * Neutre, avis contraire, question passée ou non répondue : `null`.
 */
export function requirementOf(question: BankExemplarityQuestion, answer: Answer): Requirement | null {
  if (typeof answer !== 'number') return null;
  const directed = question.polarity === '+' ? answer : -answer;
  return directed === 1 || directed === 2 ? { question, intensity: directed } : null;
}

/** L'élément relève du critère si sa catégorie et son domaine y figurent. */
export function matchesCriterion(element: Pick<PublishedExElement, 'category' | 'domain'>, criterion: BankExemplarityQuestion['criterion']): boolean {
  return criterion.categories.includes(element.category) && (criterion.domains === 'all' || criterion.domains.includes(element.domain));
}

/** `answers` : toutes les réponses de l'état, sélection politique puis bloc. */
export function exemplarityReport(bank: BankVersion, selection: Pick<Selection, 'items' | 'exemplarity'>, answers: readonly Answer[]): ExemplarityReport {
  const size = selectionSize(selection);
  if (answers.length !== size) throw new StateError('bad-answer-count', `${answers.length} réponses pour ${size} questions`);
  const block = answers.slice(selection.items.length);
  const requirements = selection.exemplarity.map((q, i) => requirementOf(q, block[i]!)).filter((r) => r !== null);
  const collator = new Intl.Collator('fr');
  // Avant les règles 5, aucune recherche n'est publiée : rapport vide plutôt que « aucun fait ».
  const candidates = bank.candidates
    .filter((c) => bank.exemplarity.checkedAt.has(c.id))
    .sort((a, b) => collator.compare(a.name, b.name) || (a.id < b.id ? -1 : 1))
    .map((c): CandidateExemplarity => {
      const elements = bank.exemplarity.elements.get(c.id) ?? [];
      return {
        candidateId: c.id,
        checkedAt: bank.exemplarity.checkedAt.get(c.id)!,
        elements: elements.map((e) => ({ ...e, strength: strengthOf(e) })),
        matches: requirements.map((requirement) => ({ requirement, elementIds: elements.filter((e) => matchesCriterion(e, requirement.question.criterion)).map((e) => e.id) })),
      };
    });
  return { candidates, requirements, blockUnanswered: !block.some((a) => typeof a === 'number') };
}
