# Contrat — cœur (`src/core`)

Module pur : aucun React, DOM, ni nombre flottant dans une décision.

## `bank` (étendu)

```ts
type BankTheme = { id: string; label: string; index: number; axis: { negative: string; positive: string } };
type BankQuestion = { /* inchangé */ polarity: Polarity };
```

## `position` (nouveau, réexporté par `@/core`)

```ts
type ThemePosition = { readonly themeIndex: number; readonly count: number; readonly value: Ratio | null };
type CandidateThemePosition = ThemePosition & {
  readonly respondentCommon: Ratio | null;
  /** Sur les questions communes, les écarts répondant − candidat vont dans les deux sens. */
  readonly opposed: boolean;
};

/** Une entrée par thème de la banque, en ordre canonique. */
function respondentPositions(bank: BankVersion, questions: readonly QuestionScore[]): readonly ThemePosition[];
function candidatePositions(bank: BankVersion, questions: readonly QuestionScore[]): readonly CandidateThemePosition[];

/** Indices des points les plus proches de `from`, ex æquo compris ; `[]` si `points` est vide. */
function closestTo(from: readonly Ratio[], points: readonly (readonly Ratio[])[]): readonly number[];

/** FR-019 : cause d'une proximité des positions supérieure de plus de 20 points à l'accord, sinon `null`. */
type GapCause = 'opposed-answers' | 'secondary-questions' | 'unknown-positions';
function gapCauseOf(respondent: ThemePosition, candidate: CandidateThemePosition, agreement: Score | null): GapCause | null;

type SideOf = { degree: 'between' } | { degree: 'rather' | 'clearly'; pole: 'negative' | 'positive' };
function sideOf(value: Ratio): SideOf;

const AGREEMENT_GAP = 20;   // points de pourcentage, strict
const BETWEEN_MAX = 20;        // % de la distance milieu-pôle, inclusif
const RATHER_MAX = 60;         // inclusif
```

- `questions` est `CandidateScore.questions`. Les réponses y étant les mêmes pour tous les candidats,
  `respondentPositions` accepte la liste de n'importe lequel.
- `closestTo` compare des carrés de distance en `Ratio`, à poids égal ; toutes les dimensions ont la même
  longueur, sinon `RangeError`.
- `gapCauseOf` renvoie `null` si une position ou l'accord est inconnu. Il compare d'abord `respondentCommon` et
  `candidate.value` : au-delà du seuil, `opposed-answers` si `opposed`, `secondary-questions` dans le cas contraire.
  Sinon il compare `respondent.value` et `candidate.value`, les deux positions affichées : au-delà du seuil,
  `unknown-positions`. Les deux arguments portent le même `themeIndex`, sinon `RangeError`. `Score.ratio` est signé : l'accord en proportion vaut
  `(ratio + 1) / 2`.

La Méthodologie affiche ces constantes et un exemple chiffré exporté, `EXAMPLE_POSITION`, qui sert aussi
de fixture de test (principe III).
