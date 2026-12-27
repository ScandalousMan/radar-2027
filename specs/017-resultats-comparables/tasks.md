# Tasks: Un seul classement, des fiches qui montrent les accords et les désaccords

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contrat du cœur](contracts/core-summary.md), [contrat d'interface](contracts/ui-et-textes.md), [quickstart.md](quickstart.md)

**Tests**: demandés par la constitution (III et V) et par les contrats. Un test nouveau est écrit avant le code et échoue d'abord.

**Organisation**: une phase par histoire, un lot par pull request. Les lots se suivent, car les lots B modifient les mêmes fichiers.

**Format**: `- [ ] ID [P?] [Story?] description et fichiers`. `[P]` : fichiers distincts, aucune dépendance envers une tâche non terminée du même groupe.

| Lot | Branche | Tâches | Commence après |
|---|---|---|---|
| A | `017-coeur-resume` | T001 à T014 | rien |
| B1 | `017-resume-candidats` | T015 à T032 | fusion de A |
| B2 | `017-ecarts-candidats` | T033 à T042 | fusion de B1 |
| B3 | `017-classement-serre` | T043 à T051 | fusion de B2 |

## Règles valables pour toutes les tâches

- Travailler sur la **v8**. Aucun lot ne lance `pnpm data:publish` et aucun fichier de `public/data/` ne change. La v9 ([PR #84](https://github.com/ScandalousMan/radar-2027/pull/84)) reste en brouillon jusqu'à la fusion du lot B3.
- Aucun nombre propre à une version n'est écrit dans un texte ou un test. Un test sur les vraies données lit la dernière version dans `public/data/versions.json`.
- Aucun score, rang, choix de questions ou format de lien ne change (FR-011). Les fixtures `src/lib/results/replay-v*.fixture.json` ne sont jamais modifiées.
- Les textes du [contrat](contracts/ui-et-textes.md) sont repris mot pour mot, avec les espaces insécables et les apostrophes typographiques qu'impose `src/i18n/messages.test.ts`. Un texte absent du contrat suit la [charte](../../docs/charte-redaction.md) et `pnpm check:wording`, sans validation à demander.
- Aucun lot B ne tourne en même temps que 018-G, qui modifie aussi `src/i18n/messages/fr.json` ([organisation](../../docs/organisation-016-018.md)).
- Vitest se lance avec `</dev/null`. Une seule suite Playwright tourne à la fois, sur le port 3000.
- Chaque branche part de `main` à jour. `tasks.md` est coché dans la pull request du lot.

---

## Phase 1: Setup

- [X] T001 Créer la branche `017-coeur-resume` depuis `main` à jour, puis vérifier que `src/lib/results/replay.test.ts` et `src/core/score` passent avant toute modification. Ce résultat sert de référence pour SC-002.

---

## Phase 2: Foundational — lot A, cœur métier

**Goal**: toutes les règles d'affichage sont des fonctions pures de `src/core`, testées, sans changement du score.

**⚠️ Aucune histoire ne commence avant la fusion de ce lot.**

### Score par sujet dans les deux modes

- [X] T002 Tests de `subjectScores` dans `src/core/score/themes.test.ts` et `src/core/score/properties.test.ts` : un score par sujet de la banque, en ordre habituel, dans les deux modes ; lignes égales à celles de `scoreCandidates` en mode complet, et à celles des sujets clés en mode court ; question à deux sujets comptée dans les deux ; `null` sous `MIN_THEME_QUESTIONS`.
- [X] T003 Extraire `subjectScores(bank, priority, questions)` de `themeScores` dans `src/core/score/themes.ts` (R2), déclarer `SubjectScore` dans `src/core/score/types.ts` et l'exporter par `src/core/score/index.ts`. `themeScores` l'emploie pour ses lignes de sujet ; la ligne `others` garde son calcul. Dépend de T002.

### Résumé, raison, écarts, classement serré

- [X] T004 [P] Tests dans `src/core/summary/summary.test.ts` : un, deux, trois, quatre et sept sujets avec score, tous égaux, égalités départagées par le nombre de questions puis l'ordre habituel dans les deux listes, sujet clé sans score gardé dans `priorities`, `empty`. Propriétés sur des banques et réponses arbitraires : aucun sujet dans deux listes (SC-003), tout sujet de `least` strictement sous le dernier de `most` (R3).
- [X] T005 [P] Tests dans `src/core/summary/reason.test.ts` : `null` si et seulement si le candidat est classé ; ordre de priorité des trois raisons ; `required` pour 1, 2, 3, 5 et 84 réponses ; `known ≥ required` équivaut au seuil du score (R7).
- [X] T006 [P] Tests dans `src/core/summary/gaps.test.ts` : tri par écart, sujet clé principal ou second, puis identifiant ; cinq au plus ; `positionGaps(a, b)` et `positionGaps(b, a)` donnent les mêmes questions ; question passée, sans réponse ou position inconnue jamais listée ; bloc d'Exemplarité absent ; `shared` distingue « mêmes positions » de « rien à comparer » (R8).
- [X] T007 [P] Tests dans `src/core/summary/tightness.test.ts` : classement vide, seul candidat, écarts affichés de 5 et 6 points, ex æquo, premier candidat compris dans `closeCount`, `allMixed` aux bornes 39, 40, 59 et 60 % (R10).
- [X] T008 [P] Écrire `candidateSummary` et `SUMMARY_LIST_SIZE` dans `src/core/summary/summary.ts`. Comparaisons avec `cmp` sur les fractions, sauf `flat`, qui compare les pourcentages affichés (R4). Dépend de T003 et T004.
- [X] T009 [P] Écrire `unrankedReason` dans `src/core/summary/reason.ts`, avec `COVERAGE_THRESHOLD` et sans nombre décimal approché. Dépend de T005.
- [X] T010 [P] Écrire `positionGaps` et `MAX_POSITION_GAPS` dans `src/core/summary/gaps.ts`. Dépend de T006.
- [X] T011 [P] Écrire `rankingTightness` et `TIGHT_RANKING_POINTS` dans `src/core/summary/tightness.ts`, avec les bornes de `BANDS`. Dépend de T007.
- [X] T012 Exporter le module par `src/core/summary/index.ts` et `src/core/index.ts`. Ajouter ses signatures et ses constantes à `src/core/contract.test.ts`, et une section « Résumé des résultats (017) » à `src/core/README.md`. Dépend de T008 à T011.
- [X] T013 Test de durée dans `src/core/summary/perf.test.ts` : résumés, raisons et sujets de 22 candidats pour 100 questions en moins de 50 ms. Chauffe non comptée, puis médiane de plusieurs passages. Dépend de T012.
- [X] T014 Contrôles du lot A : lint, types, tests unitaires, rejeu des versions 1 à 8 (`src/lib/results/replay.test.ts`) sans fixture modifiée. Ouvrir la pull request.

**Checkpoint**: le cœur donne tout ce que les lots B affichent. Rien n'a changé à l'écran.

---

## Phase 3: User Story 1 - Voir d'un coup d'œil où je rejoins chaque candidat (P1) 🎯 MVP — lot B1

**Goal**: chaque candidat classé montre ses sujets clés, les sujets les plus alignés et les moins alignés, et chaque sujet mène à ses questions.

**Independent Test**: pour trois candidats, retrouver dans la fiche les mêmes sujets, pourcentages et nombres de questions que dans le résumé.

### Vues et historique

- [X] T015 [P] [US1] Tests dans `src/lib/results/view-model.test.ts` : résumé de chaque ligne du classement, `hasQuestions`, pourcentages et nombres égaux à ceux de la fiche dans les deux modes (SC-001), y compris sur la dernière version publiée. En mode court, groupes de la fiche par sujet, sujets clés d'abord ; chaque question écrite une seule fois, sous son sujet principal ; liste des questions qui comptent aussi dans le sujet ; groupe présent même si toutes ses questions sont écrites ailleurs ; comparaison sans groupe vide. Lignes de sujet, radar et tableau de comparaison inchangés, ligne « Autres sujets » comprise.
- [X] T016 [US1] Ajouter les types à `src/lib/results/types.ts` et les calculs à `src/lib/results/view-model.ts` : résumé dans `RankingRow`, `alsoCounts` dans `QuestionGroup`, sujets regroupés par « Autres sujets » dans un champ séparé de `CandidateSheet`, car `themes` sert aussi au radar. Le module n'ajoute aucune règle de choix ou de tri de sujets : elles viennent de `src/core/summary`. Dépend de T015.
- [X] T017 [US1] Ajouter `subjectId` facultatif à la vue `candidate`, avec les tests de `src/lib/results/history.test.ts` puis le code de `src/lib/results/history.ts` et `ViewState` : valeur lue et écrite dans `history.state`, valeur invalide ignorée, adresse inchangée (R6). Dépend de T016, qui modifie aussi `types.ts`.

### Composants

- [X] T018 [US1] Ajouter à `src/i18n/messages/fr.json` les clés `ui.subjectSummary.*` et `results.candidate.alsoCounts` du contrat.
- [X] T019 [US1] Tests puis composant `src/ui/SubjectSummary/` (`SubjectSummary.test.tsx`, `SubjectSummary.tsx`, `SubjectSummary.stories.tsx`, `index.ts`), exporté par `src/ui/index.ts`. Suivre le contrat : trois listes, aucun titre pour une liste vide, une ligne si `flat`, barre décorative sans rôle `meter`, texte simple pour un sujet clé sans réponse, bouton `aria-expanded` sous 640 px, état reçu par `expanded`. Écrire toutes les stories du contrat. Dépend de T018.
- [X] T020 [US1] Modifier `src/ui/RankingList/RankingList.tsx`, ses tests et ses stories : nom du candidat en titre de niveau 3, boutons « Voir le détail » et « Comparer » avant le résumé, puis `SubjectSummary`. `src/ui/ScoreBar/ScoreBar.tsx` reçoit une option qui masque son libellé visible et garde son nom accessible, pour ne pas écrire le nom deux fois. Dépend de T019.
- [X] T021 [P] [US1] Afficher sous la ligne « Autres sujets » de `src/ui/ThemeScoreList/ThemeScoreList.tsx` la liste des sujets qu'elle regroupe, avec pourcentage ou « pas assez de données ». La liste est imbriquée dans cette ligne. Mettre à jour tests et stories.

### Page

- [X] T022 [US1] Dans la fiche de `src/app/resultats/ResultsApp.tsx`, afficher les groupes par sujet avec un titre focalisable, puis les questions qui comptent aussi dans le sujet. Chaque entrée est un bouton qui déplace la page et le focus vers la question, jamais un lien `#…`, car le fragment porte les réponses (R5). Retirer `results.candidate.othersGroup` de `src/i18n/messages/fr.json`, devenue inutile. Dépend de T016, T018 et T021.
- [X] T023 [US1] Brancher le résumé dans `src/app/resultats/ResultsApp.tsx` : ouverture de la fiche au titre du sujet, retour avec le focus sur le sujet touché, `subjectId` inconnu ignoré par `validView`. Garder les résumés ouverts dans un état par candidat et le remettre à zéro quand le lien change. Quand les citations arrivent, replacer la page sur le sujet, sauf si la personne a déjà fait défiler. Dépend de T017, T020 et T022.
- [X] T024 [US1] Parcours dans `e2e/results.spec.ts`, étiquetés `@parcours`, dans les deux modes : résumé égal au cœur et à la fiche pour trois candidats ; sujet ouvert, focus sur son titre, adresse inchangée ; retour du navigateur avec le focus sur le sujet, y compris à 320 px dans un résumé ouvert ; question qui compte aussi dans un autre sujet ; aucun défilement horizontal. Adapter les tests existants sans affaiblir une assertion : le score global reste le seul `meter` d'une ligne du classement. Dépend de T023.

**Checkpoint**: US1 fonctionne seule. Les candidats non classés s'affichent encore comme avant.

---

## Phase 4: User Story 2 - Garder les candidats non classés sous les yeux (P1) — lot B1

**Goal**: un candidat non classé dit pourquoi il ne l'est pas et montre le même résumé que les autres.

**Independent Test**: en mode complet, lire la raison et le résumé d'un candidat non classé, sans rang ni score global.

- [X] T025 [US2] Tests dans `src/lib/results/view-model.test.ts` : ordre alphabétique avec `Intl.Collator('fr')`, puis identifiant à nom égal ; raison de chaque candidat ; même résumé que pour un classé ; aucun résumé si `empty` ; raison présente dans la fiche. L'ordre de `board.insufficient` et de la section « place » ne change pas.
- [X] T026 [US2] Ajouter la raison et le résumé à `InsufficientRow` et la raison à `CandidateSheet` dans `src/lib/results/types.ts` et `src/lib/results/view-model.ts`, puis trier les lignes. Retirer le champ `unknown`. Dépend de T025.
- [X] T027 [US2] Dans `src/i18n/messages/fr.json`, ajouter `ui.insufficientList.reason.*` et retirer `ui.insufficientList.unknown`. Mettre à jour `src/i18n/messages.test.ts`, qui cite cette clé.
- [X] T028 [US2] Modifier `src/ui/InsufficientList/InsufficientList.tsx`, ses tests et ses stories : titre de niveau 3, raison, part des questions où la position est connue conservée, boutons, puis `SubjectSummary`. Écrire la raison dans un composant du même dossier, repris par la fiche. Stories : les trois raisons, aucun sujet avec score, 320 px, thème sombre. Dépend de T027.
- [X] T029 [US2] Dans `src/app/resultats/ResultsApp.tsx`, placer la liste juste après le classement, brancher résumé et ouverture d'un sujet comme pour les classés, et donner la raison dans la fiche d'un non classé. Dépend de T026 et T028.
- [X] T030 [US2] Parcours dans `e2e/results.spec.ts`, étiquetés `@parcours`, dans les deux modes : section après le classement et avant le radar ou la place ; nombres connus et requis égaux au cœur ; candidat au-dessus du seuil sans données sur les sujets clés, dont le texte parle des sujets clés sans nombre requis ; aucun rang ni score global ; ouverture d'un sujet. Remplacer l'assertion sur « N positions inconnues sur M ». Dépend de T029.
- [X] T031 [US2] Compléter `e2e/a11y.spec.ts` : résultats avec un résumé ouvert à 320 px, et fiche ouverte sur un sujet, dans les deux thèmes.
- [X] T032 [US2] Contrôles du lot B1 : tous ceux de [quickstart.md](quickstart.md), puis scénarios 1, 2, 3, 8 et 9 à l'écran, à 320 px et sur grand écran. Consigner le résultat dans `specs/017-resultats-comparables/controles.md`. Ouvrir la pull request.

**Checkpoint**: US1 et US2 sont livrables ensemble.

---

## Phase 5: User Story 3 - Voir ce qui sépare mes premiers candidats (P2) — lot B2

**Goal**: cinq questions au plus montrent où deux candidats classés ont les positions les plus éloignées, avec leurs sources.

**Independent Test**: relever à la main les plus grands écarts entre les deux premiers et les comparer à la liste.

- [ ] T033 [US3] Extraire de `src/ui/ComparisonDetail/ComparisonDetail.tsx` le bloc « question et positions » dans `src/ui/ComparisonQuestion/`, avec tests, stories et export dans `src/ui/index.ts`. La mention d'accord devient facultative. Les tests de `ComparisonDetail` passent sans modification.
- [ ] T034 [P] [US3] Tests dans `src/lib/results/view-model.test.ts` : paire de départ égale aux deux premiers du classement, ex æquo compris ; `null` avec moins de deux classés ; non classés absents du choix ; trois états `gaps`, `same`, `nothing-shared` ; aucune mention d'accord dans la vue.
- [ ] T035 [US3] Écrire la vue des écarts dans `src/lib/results/types.ts` et `src/lib/results/view-model.ts`, à partir de `positionGaps`. Dépend de T034.
- [ ] T036 [US3] Ajouter à `src/i18n/messages/fr.json` les clés `results.differences.*` du contrat, et des textes pour le chargement des sources, l'échec et le bouton qui recharge. Réutiliser un texte existant s'il dit la même chose.
- [ ] T037 [US3] Tests puis composant `src/ui/CandidateDifferences/` (`CandidateDifferences.test.tsx`, `CandidateDifferences.tsx`, `CandidateDifferences.stories.tsx`, `index.ts`), exporté par `src/ui/index.ts`. Deux listes déroulantes natives ; choisir le candidat déjà présent dans l'autre liste échange les deux ; `onNear` appelé une seule fois, et dès l'affichage sans `IntersectionObserver` ; positions visibles pendant le chargement et après un échec. Écrire toutes les stories du contrat. Dépend de T033 et T036.
- [ ] T038 [US3] Brancher la section dans `src/app/resultats/ResultsApp.tsx`, après les candidats non classés. La paire est un état de la page, remis à zéro quand le lien change. `onNear` charge avec `loadDetail` les fichiers de **tous** les candidats de la version du lien, dans l'ordre du jeu, jamais ceux de la paire seulement (R9). Le bouton relance les fichiers en échec. Dépend de T035 et T037.
- [ ] T039 [US3] Parcours dans `e2e/results.spec.ts`, étiquetés `@parcours` : questions égales au cœur, réponse, positions et sources ; autre paire ; échange ; états sans liste ; échec des sources puis rechargement ; 320 px. Dépend de T038.
- [ ] T040 [US3] Contrôle des requêtes dans `e2e/results.spec.ts` : aucun fichier de candidat tant que l'on reste en haut de page ; à l'approche de la section, un fichier par candidat, dans le même ordre pour deux liens aux premiers candidats différents. Le test du signalement depuis la comparaison attend aujourd'hui deux fichiers seulement, or atteindre le bouton « Comparer » fait passer près de la section : il vérifie désormais « aucun ou tous les candidats », jamais une partie. Dépend de T038.
- [ ] T041 [P] [US3] Compléter la règle « fichier chargé à l'ouverture d'une fiche » dans `specs/005-resultats-partage/contracts/data-and-share.md`, avec un renvoi vers R9 de la 017, et le commentaire de `loadDetail` dans `src/lib/dataset-client.ts`.
- [ ] T042 [US3] Contrôles du lot B2 : tous ceux de [quickstart.md](quickstart.md), section comprise dans `e2e/a11y.spec.ts`, puis scénarios 4, 5, 6 et 9 à l'écran. Compléter `specs/017-resultats-comparables/controles.md`. Ouvrir la pull request.

**Checkpoint**: aucune requête ne permet de deviner les premiers candidats.

---

## Phase 6: User Story 4 - Lire honnêtement un classement serré (P3) — lot B3

**Goal**: un encart prévient quand quelques points seulement séparent les candidats.

**Independent Test**: ouvrir un résultat où trois candidats tiennent en cinq points, puis un autre où le premier a dix points d'avance.

- [ ] T043 [US4] Tests puis calcul de l'encart dans `src/lib/results/view-model.test.ts`, `types.ts` et `view-model.ts`, à partir de `rankingTightness` et de classements fabriqués avec `fakeBoard` : aucun encart, serré, tous mitigés, les deux, un seul classé, aucun classé.
- [ ] T044 [US4] Ajouter `results.tight.*` et `results.mixed.*` à `src/i18n/messages/fr.json`, puis afficher l'encart avec `Notice`, sur un ton d'information, au-dessus du classement dans `src/app/resultats/ResultsApp.tsx`. Si les deux cas s'appliquent, un seul encart porte le titre « Le classement est serré » et les deux textes. `points`, `min` et `max` viennent des constantes du cœur. Dépend de T043.
- [ ] T045 [US4] Parcours dans `e2e/results.spec.ts` : encart serré avec le nombre donné par le cœur, premier candidat compris, et classement sans encart. Chercher les réponses avec `expectedBoard`, sans écrire de score en dur. Dépend de T044.

---

## Phase 7: Polish — lot B3

- [ ] T046 Ajouter à la section du calcul de `src/app/methodologie/page.tsx` les trois règles du contrat : résumé, écarts, classement serré (FR-012, R11). Écrire les textes `methodology.scoring.*` dans `src/i18n/messages/fr.json`. Les nombres viennent de `SUMMARY_LIST_SIZE`, `MAX_POSITION_GAPS`, `TIGHT_RANKING_POINTS`, `MIN_THEME_QUESTIONS` et `BANDS`. Dire que la règle est la même pour les classés et les non classés.
- [ ] T047 Compléter `e2e/methodology.spec.ts` : les trois règles affichées avec les constantes du cœur. Dépend de T046.
- [ ] T048 Relire chaque texte ajouté par la 017 avec la liste de contrôle de la [charte](../../docs/charte-redaction.md), cas limites compris : 0 %, un seul candidat, une seule question. Vérifier que la Méthodologie et le code disent la même règle.
- [ ] T049 Lancer tous les contrôles de [quickstart.md](quickstart.md) et vérifier que `git diff --stat` ne montre aucun fichier de `public/data` depuis le début de la 017.
- [ ] T050 Parcourir les neuf scénarios de [quickstart.md](quickstart.md) sur la v8, dans les deux modes et les deux thèmes, à 320 px et sur grand écran. Consigner le résultat dans `specs/017-resultats-comparables/controles.md`.
- [ ] T051 Ouvrir la pull request du lot B3. Après sa fusion, la 017 est livrée et la publication de la v9 peut commencer, selon [docs/organisation-016-018.md](../../docs/organisation-016-018.md).
- [ ] T052 Test avec cinq personnes, par le propriétaire : SC-004 et SC-005. Consigner le résultat dans `specs/017-resultats-comparables/controles.md`. Il ne bloque ni la fusion ni la v9.

---

## Exigences couvertes

| Exigence | Tâches |
|---|---|
| FR-001, FR-011 | T001, T003, T014, T049 |
| FR-002, FR-003, FR-003a, FR-004 | T004, T008, T016, T018 à T020 |
| FR-005 | T002, T003, T015, T021 |
| FR-006 | T015 à T017, T022 à T024 |
| FR-007 | T005, T009, T025 à T030 |
| FR-008 | T006, T010, T034, T035, T039 |
| FR-009 | T033, T036 à T040 |
| FR-010 | T007, T011, T043 à T045 |
| FR-012 | T046, T047 |
| SC-001 | T002, T015, T024 |
| SC-002 | T001, T014, T049 |
| SC-003 | T004 |
| SC-004, SC-005 | T052 |

## Dependencies & Execution Order

```text
Lot A  : T001 → T002 → T003 ─┬→ T004 à T007 → T008 à T011 → T012 → T013 → T014
                             │
Lot B1 : T015 → T016 → T017 ─┐
         T018 → T019 → T020 ─┼→ T022 → T023 → T024 → T025 → T026 ─┬→ T029 → T030 → T031 → T032
         T021 ───────────────┘                       T027 → T028 ─┘
Lot B2 : T033, T036 → T037 ─┬→ T038 → T039 → T040 → T042
         T034 → T035 ───────┘         T041 ─────────↗
Lot B3 : T043 → T044 → T045 → T046 → T047 → T048 → T049 → T050 → T051 → T052
```

- US1 et US2 sont dans la même pull request. US2 réutilise `SubjectSummary` et l'ouverture d'un sujet.
- US3 et US4 n'emploient que le cœur du lot A. Elles attendent B1 et B2 à cause de `ResultsApp.tsx`, `view-model.ts` et `fr.json`.

## Parallel Example

```text
Lot A  : T004, T005, T006 et T007 ensemble, puis T008, T009, T010 et T011 ensemble
Lot B1 : vues (T015, T016) et composants (T018 à T021) en même temps
Lot B2 : T033 et T034 en même temps ; T041 à tout moment
```

Les tâches sont assez courtes pour un seul agent par lot. Deux agents ne modifient jamais `fr.json`, `types.ts`, `view-model.ts` ou `ResultsApp.tsx` en même temps.

## Implementation Strategy

1. **Lot A** : rien ne change à l'écran, et le rejeu prouve que les scores sont intacts.
2. **MVP** : le lot B1, avec US1 et US2, qui répond aux deux retours les plus gênants.
3. **Lot B2**, puis **lot B3** : chacun laisse le site utilisable et publiable sur la v8.
4. **v9** : seulement après la fusion de B3.
