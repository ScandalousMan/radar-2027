# Data Model: 017 Résultats comparables

Aucune entité enregistrée, aucun champ publié et aucun format de lien ne change. Tout est dérivé du `Scoreboard`. Types exacts : [contrat du cœur](contracts/core-summary.md).

## Score d'un sujet (`SubjectScore`)

| Champ | Contenu |
|---|---|
| `themeIndex`, `themeId` | sujet, en ordre habituel |
| `priority` | sujet clé ou non |
| `count` | questions répondues où la position du candidat est connue |
| `score` | score, ou `null` si `count` est inférieur à 2 |

En mode complet, ces valeurs sont celles de `ThemeScore`. En mode court, celles des sujets clés le sont aussi.

## Résumé d'un candidat (`CandidateSummary`)

| Champ | Règle |
|---|---|
| `priorities` | tous les sujets clés, en ordre habituel, y compris sans score |
| `most` | 0 à 3 sujets qui ne sont pas des sujets clés (R3) |
| `least` | 0 à 3 autres sujets, strictement moins alignés que le dernier de `most` |
| `flat` | `null`, ou le pourcentage commun et le nombre de sujets (R4) ; `most` et `least` sont alors vides |
| `empty` | vrai si aucun sujet, clé ou non, n'a de score : l'interface n'affiche alors que la raison |

Invariants : aucun sujet dans deux listes ; tout sujet de `most` et de `least` a un score ; l'ordre des réponses et des candidats ne change pas le résultat.

## Raison d'un candidat non classé (`UnrankedReason`)

| `kind` | Quand | Champs |
|---|---|---|
| `no-answer` | aucune réponse par une valeur | |
| `too-few-positions` | moins de 60 % de positions connues | `known`, `answered`, `required` |
| `too-few-on-priorities` | seuil atteint, mais aucun sujet clé n'a de score | `known`, `answered` |

`required` est le plus petit entier dont la part dans `answered` atteint `COVERAGE_THRESHOLD`. L'ordre du tableau est l'ordre de priorité. Un candidat classé n'a pas de raison.

## Écart entre deux candidats (`PositionGap`)

| Champ | Contenu |
|---|---|
| `questionId` | question répondue par une valeur |
| `answer` | réponse de la personne |
| `positions` | les deux positions, dans l'ordre des candidats demandés |
| `gap` | valeur absolue de leur différence, de 1 à 4 |
| `priority` | vrai si l'un des sujets de la question est un sujet clé |

La liste est accompagnée du nombre de questions où les deux positions sont connues (`shared`), ce qui distingue « mêmes positions » de « rien à comparer ».

## Classement serré (`RankingTightness`)

| Champ | Règle |
|---|---|
| `closeCount` | candidats à cinq points affichés ou moins du premier, premier compris ; 0 sans classement |
| `allMixed` | vrai si tous les classés sont dans la bande `mixed`, et qu'il y en a au moins un |

## États de l'interface

| État | Porté par | Durée |
|---|---|---|
| Sujet visé dans la fiche | `history.state`, champ facultatif de `ViewState` | entrée d'historique |
| Résumés ouverts sur téléphone | état React de `ResultsApp`, par candidat | page ; remis à zéro quand le lien change |
| Paire de candidats choisie | état React de `ResultsApp` | page ; remise à zéro quand le lien change |
| Sources de tous les candidats | cache de `loadDetail` : `idle`, `loading`, `ready`, `error` | page |
