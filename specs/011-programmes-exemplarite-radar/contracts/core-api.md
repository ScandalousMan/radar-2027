# Contrat — API du cœur (011)

Module `src/core`, pur, sans React, DOM ni horloge (principe III). Ajouts et changements seulement.

## `bank`

```ts
type BankExemplarityQuestion = {
  readonly id: string; readonly text: string; readonly principle: string;
  readonly polarity: '+' | '-'; readonly index: number;  // index dans le bloc
  readonly criterion: { readonly categories: readonly ExCategory[]; readonly domains: readonly ExDomain[] | 'all' };
};

type BankVersion = {
  // … existant …
  readonly selectionRules: 1 | 2 | 3 | 4 | 5;
  /** Vide si `selectionRules` < 5. */
  readonly exemplarity: {
    readonly questions: readonly BankExemplarityQuestion[];
    readonly elements: ReadonlyMap<string, readonly PublishedExElement[]>;
  };
};
```

## `selection`

```ts
type Selection = {
  // … existant (items = sélection politique, inchangée) …
  /** Bloc d'Exemplarité : toutes les questions de `bank.exemplarity.questions`, ordre canonique ; vide avant les règles 5. */
  readonly exemplarity: readonly BankExemplarityQuestion[];
};

/** Nombre total de réponses encodées : `items.length + exemplarity.length`. */
function selectionSize(selection: Selection): number;
```

Propriétés testées :

- `selectQuestions(bank5, m, p).items` = `selectQuestions(bank4, m, p).items` pour une banque
  identique hors bloc ;
- `exemplarity` ne dépend ni du mode ni des priorités ;
- déterminisme ; snapshot des règles 1 à 4 inchangé.

## `codec`

Aucun changement d'interface. `ResultState.answers.length` = `selectionSize(selection)` ; le codec
vérifie la longueur avec cette taille. Propriétés : bijection en règles 5 ; rejeu des fixtures v1 à v7
identique octet pour octet.

## `score`

Aucun changement d'interface. `scoreboard` ne lit que les `items.length` premières réponses.
Propriété : pour tout état, remplacer n'importe quelle réponse du bloc ne change aucun champ du
`Scoreboard`.

## `exemplarity` (nouveau)

```ts
type Strength = 'forte' | 'faible';
type Requirement = { readonly question: BankExemplarityQuestion; readonly intensity: 1 | 2 };

/** Force dérivée d'un élément. */
function strengthOf(e: PublishedExElement): Strength;

/** Exigence exprimée par une réponse, ou `null` (neutre, désaccord, passée, non répondue). */
function requirementOf(q: BankExemplarityQuestion, a: Answer): Requirement | null;
// polarité '+' : a ∈ {1, 2} → intensité a ; polarité '−' : a ∈ {−1, −2} → intensité |a|

/** Un élément relève-t-il du critère ? */
function matchesCriterion(e: PublishedExElement, c: BankExemplarityQuestion['criterion']): boolean;

type CandidateExemplarity = {
  readonly candidateId: string;
  readonly checkedAt: string;
  readonly elements: readonly (PublishedExElement & { readonly strength: Strength })[];
  /** Une entrée par exigence exprimée, dans l'ordre du bloc ; `elements` peut être vide. */
  readonly matches: readonly { readonly requirement: Requirement; readonly elementIds: readonly string[] }[];
};

type ExemplarityReport = {
  /** Ordre alphabétique des noms (collation `fr`), jamais l'ordre du classement. */
  readonly candidates: readonly CandidateExemplarity[];
  readonly requirements: readonly Requirement[];
  /** Vrai si aucune réponse numérique dans le bloc. */
  readonly blockUnanswered: boolean;
};

function exemplarityReport(bank: BankVersion, selection: Selection, answers: readonly Answer[]): ExemplarityReport;
```

Propriétés et fixtures :

- aucun champ numérique agrégé (pas de total, de note ni de rang) dans `ExemplarityReport` (test de
  forme) ;
- `matches[i].elementIds` ⊆ ids des éléments du candidat qui satisfont `matchesCriterion` ;
- inverser la polarité d'une question et la réponse donne la même exigence ;
- l'ordre des candidats ne dépend pas des réponses politiques ;
- exemples chiffrés repris sur la page Méthodologie (fixtures `exemplarity/examples.ts`).

## `dataset`

Types de [published-dataset.md](published-dataset.md) ; listes fermées exportées (`EX_CATEGORIES`,
`EX_STAGES`, `EX_DOMAINS`, `EX_SOURCE_NATURES`) et partagées avec les schémas Zod des scripts.
