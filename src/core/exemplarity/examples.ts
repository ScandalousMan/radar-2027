// Exemples de la confrontation par critère, partagés entre les tests et la page Méthodologie (R12).
// Entièrement fictifs : « Candidat A », « Candidat B », aucune personne ni affaire réelle.
import type { ExCategory, ExDomain, Polarity, ExCriterion } from '../dataset';
import type { Answer } from '../types';

export type ExemplarityExample = {
  readonly id: string;
  readonly question: { readonly text: string; readonly principle: string; readonly polarity: Polarity; readonly criterion: ExCriterion };
  readonly answer: Answer;
  /** Exigence attendue : intensité, ou `null` si la réponse n'exprime aucune exigence. */
  readonly intensity: 1 | 2 | null;
  readonly candidates: readonly {
    readonly name: string;
    readonly elements: readonly { readonly id: string; readonly category: ExCategory; readonly domain: ExDomain }[];
    /** Éléments qui relèvent du critère, si une exigence est exprimée. */
    readonly matched: readonly string[];
  }[];
};

const CANDIDATE_A = [
  { id: 'candidat-a-exe-001', category: 'condamnation_definitive', domain: 'probite' },
  { id: 'candidat-a-exe-002', category: 'condamnation_definitive', domain: 'expression' },
] as const;
const CANDIDATE_B = [{ id: 'candidat-b-exe-001', category: 'procedure_en_cours', domain: 'probite' }] as const;

const POSITIVE = {
  text: 'Énoncé fictif favorable à l’exigence.',
  principle: 'l’absence de condamnation définitive pour atteinte à la probité',
  polarity: '+',
  criterion: { categories: ['condamnation_definitive'], domains: ['probite'] },
} as const;

const NEGATIVE = {
  text: 'Énoncé fictif contraire à l’exigence.',
  principle: 'l’absence de procédure en cours',
  polarity: '-',
  criterion: { categories: ['procedure_en_cours'], domains: 'all' },
} as const;

export const EXEMPLARITY_EXAMPLES: readonly ExemplarityExample[] = [
  {
    id: 'accord',
    question: POSITIVE,
    answer: 2,
    intensity: 2,
    candidates: [
      { name: 'Candidat A', elements: CANDIDATE_A, matched: ['candidat-a-exe-001'] },
      { name: 'Candidat B', elements: CANDIDATE_B, matched: [] },
    ],
  },
  {
    id: 'desaccord-question-inverse',
    question: NEGATIVE,
    answer: -1,
    intensity: 1,
    candidates: [
      { name: 'Candidat A', elements: CANDIDATE_A, matched: [] },
      { name: 'Candidat B', elements: CANDIDATE_B, matched: ['candidat-b-exe-001'] },
    ],
  },
  {
    id: 'sans-exigence',
    question: POSITIVE,
    answer: -2,
    intensity: null,
    candidates: [
      { name: 'Candidat A', elements: CANDIDATE_A, matched: [] },
      { name: 'Candidat B', elements: CANDIDATE_B, matched: [] },
    ],
  },
];
