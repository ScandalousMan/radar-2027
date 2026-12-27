# `src/core` — cœur métier

Ce dossier accueille le **domaine** de radar-2027 : des fonctions pures, sans interface,
consommées par les scripts de données, les parcours (004) et les résultats (005). L'API publique
est réexportée par [`index.ts`](index.ts) (`@/core`) et décrite dans
[`specs/003-domaine-score-selection-codec/contracts/core-api.md`](../../specs/003-domaine-score-selection-codec/contracts/core-api.md).

| Module | Rôle | Fonctionnalité |
|---|---|---|
| [`dataset/`](dataset) | types et schémas Zod du jeu publié, couverture de corpus, pouvoir discriminant | 002 |
| [`types.ts`](types.ts) | `Mode`, `Answer`, `ResultState`, motifs typés, constantes (`N`, planchers, poids, seuils) | 003 |
| [`ratio.ts`](ratio.ts) | rationnels exacts en BigInt, troncatures en pourcentage | 003 |
| [`bank/`](bank) | vue « version de banque » d'un `main.json` (`bankFromDataset`), sujets prioritaires | 003 |
| [`selection/`](selection) | quotas, remplissage glouton (règles 1) ou par enjeu et par ancrage (règles 2), tourniquet : `selectQuestions` | 003, 007 |
| [`score/`](score) | concordance, scores de thème, `P`, `W`, couverture, plafond `G = min(W, P)`, bandes, classement : `scoreCandidates` ; exemples A et B | 003 |
| [`summary/`](summary) | résumé d'un candidat par sujet, raison d'un candidat non classé, questions qui séparent deux candidats, classement serré | 017 |
| [`position/`](position) | place du répondant et des candidats entre les deux pôles d'un sujet, plus proches, côté, cause d'un écart avec l'accord ; exemple `EXAMPLE_POSITION` | 015 |
| [`exemplarity/`](exemplarity) | confrontation des exigences du répondant aux faits publiés, par critère, sans total ni rang : `exemplarityReport` ; exemples fictifs de la Méthodologie | 011 |
| [`codec/`](codec) | fragment `#1.<charge>` ↔ état : base64url, 3 bits par réponse, CRC-8, motifs de rejet ; fragments de référence | 003 |

Graphe de dépendances : `dataset ← bank ← selection ← score, codec, exemplarity`, puis `score ← position, summary`. `zod` est la seule
dépendance tierce autorisée dans `src/core` (validation pure, sans I/O).

## Règles

- **Arithmétique exacte** : toute grandeur de score est un `Ratio` BigInt ; les pourcentages
  affichés sont tronqués en entiers (`floorPercentSigned`, `floorPercentUnit`) et décident rangs
  et bandes. Le champ `approx` (flottant) ne sert qu'à l'affichage.
- **Erreurs** : une `StateError` (ou `BankError`) signale un appel incorrect ; un lien invalide
  produit toujours un `DecodeResult` `{ ok: false, reason }`, jamais d'exception.
- **Aucune chaîne destinée à l'utilisateur** : seulement des identifiants typés (`Band`,
  `RejectionReason`, `ExclusionReason`, `'others'`) que les interfaces traduisent.
- Les banques fictives de test (`bank/fixtures.ts`) ne sont pas réexportées ; les tests du
  domaine ne lisent jamais `public/data`.

## Rejouer un ancien lien (004, 005)

Chaque version de banque fige thèmes, questions, candidats et positions. Un lien se décode avec
la version qu'il désigne, jamais avec la version courante (FR-039, FR-040) :

```ts
const header = decodeHeader(hash, registry.current);              // sans banque : version, mode, sujets
if (!header.ok) return showRejection(header.reason);
const ds = header.value.bankVersion === registry.current
  ? currentMain
  : await fetchMain(header.value.bankVersion);                     // effet de bord : hors de src/core
const bank = bankFromDataset(MainDatasetSchema.parse(ds));
const decoded = decodeFragment(hash, bank);
if (!decoded.ok) return showRejection(decoded.reason);
const selection = selectQuestions(bank, decoded.value.mode, decoded.value.priorities);
const board = scoreCandidates({ bank, selection, state: decoded.value, versionCount: registry.current });
// board.priorVersion et board.bankPublishedAt signalent une version antérieure.
```

Un nouveau résultat s'encode toujours avec la banque de la version courante
(`encodeFragment(state, currentBank)`, FR-038).

## Frontière

Conformément au principe III de la [constitution](../../.specify/memory/constitution.md) :

- aucun import de `react`, `react-dom`, `next`, `next/*`, ni de `src/ui`, `src/app` ou `scripts/` ;
- aucun accès au DOM, au réseau, à l'horloge ou à l'aléatoire ;
- uniquement des fonctions pures et déterministes, couvertes par des tests unitaires et des
  tests de propriétés.

La frontière est imposée par la règle `no-restricted-imports` de `eslint.config.mjs`, appliquée
à `src/core/**`. Un import interdit fait échouer `pnpm lint` en désignant la ligne fautive.
Le test `src/lib/core-boundary.test.ts` vérifie que cette règle reste active.

## Règles de sélection versionnées (007)

`selectQuestions` choisit son remplissage d'après `bank.selectionRules`, déclaré par le `main.json`
de la version : absent ou `1` (versions 1 et 2) = règles de 003, inchangées bit pour bit ;
`2` (à partir de la version 3) = `fillQuotasBySubject` : une seule question par enjeu
(`subject`), les quotas s'appliquent au seul thème d'ancrage, le reliquat se répartit par tours
d'une question par thème. Toute autre valeur est refusée (`unknown-selection-rules`).

`3` = couverture comme premier critère (009) ; `4` = `3` avec une liste commune en mode court (013) ;
`5` = `4`, inchangées dans les deux modes, plus le bloc d'Exemplarité (011).

## Exemplarité (011)

En règles 5, `main.json` porte un bloc `exemplarity` à part : ni thème, ni question politique, ni
position. `selectQuestions` le rend dans `selection.exemplarity`, après `selection.items`, quels que
soient le mode et les sujets. Un état contient donc `selectionSize(selection)` réponses : les
`items.length` premières sont politiques, les suivantes sont celles du bloc (`unanswered` s'il est
ignoré). Le format du lien ne change pas. `scoreCandidates` ne lit que les réponses politiques ;
`exemplarityReport` ne lit que le bloc et range les candidats par ordre alphabétique.

## Positions par sujet (015)

Une **position** n'est pas un accord : c'est la place d'une personne entre les deux pôles d'un sujet
(`BankTheme.axis`), dans [−1, +1], +1 étant le pôle `positive`.

- Moyenne de `polarité × valeur / 2` sur les questions dont le sujet est le **thème principal**
  (`themeIndices[0]`) ; `null` sous `MIN_THEME_QUESTIONS` questions. L'accord compte aussi les thèmes
  secondaires : il peut être connu quand la position ne l'est pas.
- `candidatePositions` ne lit que les questions répondues où la position du candidat est connue, et
  donne la position du répondant sur ces mêmes questions (`respondentCommon`).
- `closestTo` compare des carrés de distance euclidienne en `Ratio` : ex æquo exacts.
- `gapCauseOf` signale une proximité (`1 − |u − c| / 2`) supérieure de plus de `AGREEMENT_GAP` points à
  l'accord : `opposed-answers`, `secondary-questions`, ou `unknown-positions` si l'écart n'apparaît
  qu'entre les deux positions affichées. `Score.ratio` est signé : l'accord vaut `(ratio + 1) / 2`.
- `sideOf` donne le degré (`between`, `rather`, `clearly`) et le pôle, à traduire par l'interface.

## Résumé des résultats (017)

`summary` lit la sortie de `scoreCandidates` et ne la modifie jamais : aucun score, aucun rang n'en dépend.

- `subjectScores` (module `score`) donne un score par sujet de la banque **dans les deux modes**. En mode
  complet, ce sont les lignes de `CandidateScore.themes`. En mode court, `themes` garde sa ligne `others`,
  seule utilisée par le score global.
- `candidateSummary` range ces sujets : tous les sujets clés (`priorities`), puis au plus
  `SUMMARY_LIST_SIZE` sujets les plus alignés (`most`) et les moins alignés (`least`) parmi les autres.
  Ordre : fraction exacte, nombre de questions décroissant, ordre habituel. Un sujet de `least` est
  strictement sous le dernier de `most`. `flat` remplace les deux listes quand tous les autres sujets,
  deux au moins, affichent le même pourcentage.
- `unrankedReason` vaut `null` si et seulement si le candidat est classé. Sinon, dans cet ordre :
  `no-answer`, `too-few-positions` (avec le nombre requis, calculé en entiers), `too-few-on-priorities`.
- `positionGaps` liste au plus `MAX_POSITION_GAPS` questions répondues où deux positions connues
  diffèrent : écart décroissant, sujets clés, identifiant. `shared` à 0 signifie « rien à comparer ».
- `rankingTightness` compte les candidats à `TIGHT_RANKING_POINTS` points affichés ou moins du premier,
  premier compris, et dit si tous les classés sont dans la bande `mixed`.
