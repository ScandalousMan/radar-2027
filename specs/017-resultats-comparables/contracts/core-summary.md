# Contrat : `src/core/summary`

Fonctions pures, sans texte destiné à l'utilisateur. Règles : [data-model.md](../data-model.md) et [research.md](../research.md).

```ts
export const SUMMARY_LIST_SIZE = 3;
export const MAX_POSITION_GAPS = 5;
export const TIGHT_RANKING_POINTS = 5;

export type SubjectScore = {
  readonly themeIndex: number; readonly themeId: string;
  readonly priority: boolean; readonly count: number; readonly score: Score | null;
};

export type CandidateSummary = {
  readonly priorities: readonly SubjectScore[];
  readonly most: readonly SubjectScore[];
  readonly least: readonly SubjectScore[];
  readonly flat: null | { readonly percent: number; readonly count: number };
  readonly empty: boolean;
};

export type UnrankedReason =
  | { readonly kind: 'no-answer' }
  | { readonly kind: 'too-few-positions'; readonly known: number; readonly answered: number; readonly required: number }
  | { readonly kind: 'too-few-on-priorities'; readonly known: number; readonly answered: number };

export type PositionGap = {
  readonly questionId: string; readonly answer: ScaleValue;
  readonly positions: readonly [ScaleValue, ScaleValue];
  readonly gap: 1 | 2 | 3 | 4; readonly priority: boolean;
};

// src/core/score/themes.ts : un score par sujet de la banque, en ordre habituel, dans les deux modes.
export function subjectScores(bank: BankVersion, priority: ReadonlySet<number>, questions: readonly QuestionScore[]): readonly SubjectScore[];

export function candidateSummary(subjects: readonly SubjectScore[]): CandidateSummary;
export function unrankedReason(score: CandidateScore): UnrankedReason | null;
export function positionGaps(bank: BankVersion, priority: ReadonlySet<number>, a: CandidateScore, b: CandidateScore): { readonly gaps: readonly PositionGap[]; readonly shared: number };
export function rankingTightness(ranked: readonly CandidateScore[]): { readonly closeCount: number; readonly allMixed: boolean };
```

`SubjectScore` est déclaré dans `score/types.ts`. Les comparaisons utilisent `cmp` sur les fractions, sauf celles que la spec fonde sur les pourcentages affichés (`flat`, `closeCount`, `allMixed`).

## Tests exigés

| Propriété | Couvre |
|---|---|
| En mode complet, `subjectScores` égale les lignes de `scoreCandidates`. En mode court, les lignes des sujets clés sont égales | SC-001, FR-005 |
| Aucun sujet dans deux listes, sur des banques et réponses arbitraires | SC-003 |
| Tout sujet de `least` est strictement sous le dernier de `most` | R3 |
| Égalité : nombre de questions, puis ordre habituel, dans les deux listes | FR-004 |
| Un, deux, trois, quatre et sept sujets avec score ; tous égaux | cas limites |
| `required` : bornes pour 1, 2, 3, 5 et 84 réponses ; `known ≥ required` équivaut au seuil du score | FR-007 |
| `unrankedReason` est `null` si et seulement si le candidat est classé | FR-007 |
| `positionGaps(a, b)` et `positionGaps(b, a)` donnent les mêmes questions dans le même ordre | FR-008 |
| Question passée, sans réponse, ou position inconnue : jamais listée ; bloc d'Exemplarité absent | FR-008 |
| Classement vide, seul candidat, écarts de 5 et 6 points, ex æquo | FR-010 |
| Rejeu des versions 1 à 8 sans modification des fixtures | FR-011, SC-002 |
