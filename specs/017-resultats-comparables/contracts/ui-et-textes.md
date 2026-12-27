# Contrat : interface et textes de la 017

Les formulations suivent la [charte](../../../docs/charte-redaction.md). Un texte existant est réutilisé quand il dit la même chose.

## Ordre de la page de résultats

1. En-tête et sens de l'échelle
2. Encart du classement serré
3. Classement, avec le résumé de chaque candidat
4. Données insuffisantes, avec le même résumé
5. Ce qui sépare deux candidats
6. Radar (mode court) ou place parmi les candidats (mode complet), Exemplarité
7. Comparaison, avis, partage : inchangés

## `SubjectSummary`

```ts
type SummaryRow = { subjectId: string; label: string; percent: number | null; count: number; hasQuestions: boolean };
type SubjectSummaryProps = {
  name: string;                    // candidat, pour les noms accessibles
  priorities: readonly SummaryRow[];
  most: readonly SummaryRow[];
  least: readonly SummaryRow[];
  flat: null | { percent: number; count: number };
  expanded: boolean;               // autres listes ouvertes sous 640 px
  onExpandedChange: (expanded: boolean) => void;
  onOpenSubject: (subjectId: string) => void;
};
```

- Trois listes titrées. Une liste vide n'a pas de titre.
- Chaque sujet est un bouton : nom, pourcentage, barre décorative, nombre de questions. Son nom accessible dit aussi le candidat et l'action.
- Un sujet clé sans score affiche « pas assez de données ». Il reste un bouton si la personne a répondu à une de ses questions, sinon c'est un simple texte.
- Sous 640 px, les sujets clés sont visibles. Un bouton avec `aria-expanded` ouvre les autres listes. Au-delà, tout est visible en trois colonnes et ce bouton est absent.
- Le masquage dépend du CSS et de l'état du bouton, jamais d'une mesure d'écran en JavaScript.
- Cet état est gardé par `ResultsApp`, candidat par candidat. L'ouverture d'une fiche retire le classement de la page : sans cela, le sujet touché serait masqué au retour et ne pourrait pas reprendre le focus.

Stories : classé, non classé, sujet clé sans données, liste basse absente, tous au même pourcentage, libellés longs, 320 px ouvert et fermé, sombre.

## `RankingList` et `InsufficientList`

- Le nom du candidat devient un titre de niveau 3. « Voir le détail » et « Comparer » précèdent le résumé.
- `InsufficientList` : ordre alphabétique, raison, résumé sauf si `empty`. Aucun rang, aucun score global. La mention « Position connue sur … % des questions » (012) est conservée.

## Fiche d'un candidat

- « Scores par sujet » : inchangé en mode complet. En mode court, la ligne « Autres sujets » reste, suivie de la liste des sujets qu'elle regroupe.
- Questions groupées par sujet dans les deux modes. Le titre du groupe est focalisable et porte `data-group`.
- Sous un groupe, liste des questions qui comptent aussi dans ce sujet. Chaque entrée est un bouton qui mène à la question.
- Un groupe existe dès qu'une question répondue compte dans le sujet, même si elle est écrite ailleurs.
- Non classé : la fiche donne la même raison que la liste.
- Le détail de la comparaison reprend ces groupes, sauf ceux où aucune question n'est écrite : un bloc à déplier sans question n'aurait pas d'intérêt. Son tableau et ses radars ne changent pas.

## `CandidateDifferences`

```ts
type CandidateDifferencesProps = {
  options: readonly { id: string; name: string }[];   // classés, dans l'ordre du classement
  pair: readonly [string, string];
  onPairChange: (pair: readonly [string, string]) => void;
  questions: readonly ComparisonQuestionView[];
  state: 'gaps' | 'same' | 'nothing-shared';
  detailState: 'idle' | 'loading' | 'ready' | 'error';
  onNear: () => void;                                  // la section approche de l'écran
  onRetry: () => void;
};
```

- Absente avec moins de deux candidats classés.
- Deux listes déroulantes natives avec étiquette. Choisir le candidat déjà présent dans l'autre liste échange les deux.
- Chaque question : énoncé avec ses termes définis, réponse de la personne, position de chaque candidat, niveau de preuve, citation, source, signalement. Aucune mention d'accord ni de gagnant.
- `onNear` est appelé une fois et déclenche le chargement des sources de **tous** les candidats (R9). Sans `IntersectionObserver`, il est appelé à l'affichage.

Le bloc « question et deux positions » est extrait de `ComparisonDetail` dans `ComparisonQuestion`, employé par les deux.

Stories : cinq écarts, un seul, mêmes positions, rien à comparer, sources en chargement et en erreur, 320 px, sombre.

## Textes

| Clé | Texte |
|---|---|
| `ui.subjectSummary.priorities` | Vos sujets clés |
| `ui.subjectSummary.most` | Vous êtes le plus alignés |
| `ui.subjectSummary.least` | Vous êtes le moins alignés |
| `ui.subjectSummary.count` | `{count, plural, one {# question} other {# questions}}` |
| `ui.subjectSummary.flat` | `Sur {count} autres sujets, votre score est le même : {percent}.` |
| `ui.subjectSummary.more` / `less` | Voir les autres sujets / Masquer les autres sujets |
| `ui.subjectSummary.open` | `{label}, {percent} avec {name}, {count, plural, one {# question} other {# questions}}. Voir les questions` |
| `ui.subjectSummary.openMissing` | `{label}, pas assez de données pour {name}. Voir les questions` |
| `ui.insufficientList.reason.positions` | `{known, plural, =0 {Nous ne connaissons aucune de ses positions} one {Nous connaissons # de ses positions} other {Nous connaissons # de ses positions}} sur {answered, plural, one {votre réponse} other {vos # réponses}}. Il en faudrait {required}.` |
| `ui.insufficientList.reason.priorities` | `Nous connaissons {known} de ses positions sur {answered, plural, one {votre réponse} other {vos # réponses}}, mais pas assez sur vos sujets clés pour le classer.` |
| `ui.insufficientList.reason.noAnswer` | Vous n’avez donné votre avis sur aucune question. |
| `results.candidate.alsoCounts` | `{count, plural, one {Cette question compte} other {Ces questions comptent}} aussi dans ce sujet` |
| `results.differences.title` | `Ce qui sépare {a} et {b}` |
| `results.differences.intro` | `{count, plural, one {Voici la question} other {Voici les # questions}} où leurs positions sont les plus éloignées, parmi celles auxquelles vous avez répondu.` |
| `results.differences.first` / `second` | Premier candidat / Deuxième candidat |
| `results.differences.same` | `{a} et {b} ont la même position sur toutes les questions que nous pouvons comparer.` |
| `results.differences.nothingShared` | `Nous ne connaissons pas à la fois la position de {a} et celle de {b} sur les questions auxquelles vous avez répondu.` |
| `results.tight.title` | Le classement est serré |
| `results.tight.body` | `{count} candidats se tiennent en {points} points ou moins. Leur ordre peut changer avec une ou deux réponses.` |
| `results.mixed.title` | Aucun candidat ne se détache |
| `results.mixed.body` | `Vos réponses ne vous rapprochent nettement d’aucun candidat. {count, plural, one {Le seul score est} other {Tous les scores sont}} entre {min} et {max} %.` |
| `methodology.scoring.summaryTitle` / `summary`, `summaryTies` | Lire le résumé d’un candidat / règle de R3 et R4 |
| `methodology.scoring.differencesTitle` / `differences` | Ce qui sépare deux candidats / règle de R8 |
| `methodology.scoring.tightTitle` / `tight` | Classement serré / règle de R10 |

Si les deux encarts s'appliquent, un seul s'affiche avec le titre « Le classement est serré » et les deux textes.

La clé `ui.insufficientList.unknown` est supprimée, car la raison la remplace. La clé `results.candidate.othersGroup` l'est aussi, car la fiche n'a plus de groupe commun aux autres sujets.
