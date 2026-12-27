# Tasks: Textes clairs, réponse neutre et termes définis

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/ui-et-textes.md](contracts/ui-et-textes.md), [textes.md](textes.md), [quickstart.md](quickstart.md)

**Tests**: demandés par la constitution (III et V) et par le plan. Un test nouveau est écrit avant le code et échoue d'abord.

**Organisation**: une phase par histoire. Chaque tâche porte aussi son lot, car les lots A, B et C avancent en même temps, chacun dans sa branche et sa pull request ([organisation](../../docs/organisation-016-018.md)).

**Format**: `- [ ] ID [P?] [Story?] description et fichiers`. `[P]` : fichiers distincts, aucune dépendance envers une tâche non terminée de la même phase.

| Lot | Branche | Tâches |
|---|---|---|
| A | `016-textes-clairs` | T001 à T013 |
| B | `016-termes-surlignes` | T014 à T017 |
| C, puis E | `016-glossaire-2` | T018 à T026 |
| D | `016-candidats-classes`, à partir de A | T027 à T031 |
| F | `publication-v9`, hors de la 016 | aucune tâche ici |

## Règles valables pour toutes les tâches

- Travailler sur la **v8**. Aucun lot ne lance `pnpm data:publish` et aucun fichier de `public/data/versions/` ne change.
- Aucun nombre propre à une version n'est écrit dans un texte ou un test.
- Tout texte visible suit la [charte](../../docs/charte-redaction.md). Les textes retenus sont appliqués mot pour mot ; seules les espaces insécables et les apostrophes typographiques sont ajustées, car `src/i18n/messages.test.ts` les impose.
- `fr.json` appartient au lot A, puis au lot D. Le lot B ne le modifie pas.
- `tasks.md` n'est coché que par l'agent principal, sur la branche du lot A puis du lot D.
- Vitest se lance avec `</dev/null`. Une seule suite Playwright tourne à la fois : tous les parcours utilisent le port 3000.

---

## Phase 1: Setup

- [X] T001 Vérifier que chaque « Actuel » de `specs/016-textes-clairs/textes.md` est égal au texte de `src/i18n/messages/fr.json`, puis écrire chaque « Retenu » avec un script à usage unique, non versionné (R1). Le script refuse d'écrire si un texte diffère ou si les variables ICU changent, hors formes du pluriel. Attendu : 153 clés comparées, 117 textes remplacés, 36 gardés. Les numéros 154 à 173 ne sont pas concernés.

---

## Phase 2: Foundational

**⚠️ Le lot A doit finir cette phase avant ses histoires. Les lots B et C n'en dépendent pas.**

- [X] T002 Aligner les 14 textes hors liste qui emploient un mot écarté (R2) dans `src/i18n/messages/fr.json` : `ui.coverageList.coverageLabel`, `ui.questionCard.themes`, `ui.themeScoreList.others`, `ui.comparisonTable.theme`, `ui.radarChart.axes`, `ui.radarChart.theme`, `methodology.selection.coverage`, `methodology.selection.priorities`, `methodology.coverage.priorities`, `methodology.themes.title`, `methodology.scoring.exampleA`, `methodology.scoring.exampleB`, `results.candidate.othersGroup`, `privacy.measured.fieldsIntro`. Ajouter chaque changement à une section « Textes ajoutés par l'agent » de `textes.md`, au même format, avec les numéros suivants. Dépend de T001.

**Checkpoint**: `src/i18n/messages.test.ts` passe.

---

## Phase 3: User Story 5 - Lire un site écrit par une personne (P1) — lot A

**Goal**: tous les textes d'interface retenus sont en ligne et une vérification signale les mots écartés.

**Independent Test**: `pnpm check:wording` ne trouve aucun mot écarté hors des exceptions, et chaque texte retenu se retrouve dans `fr.json`.

- [X] T003 [US5] Adapter les tests, stories et fixtures qui écrivent un ancien texte en dur, dans `src/**` et `e2e/**` (dont `e2e/methodology.spec.ts` et `e2e/results.spec.ts`). Préférer la lecture du message par sa clé. Aucune assertion n'est supprimée ni affaiblie.
- [X] T004 [P] [US5] Tests de la vérification dans `src/i18n/wording.test.ts` et `scripts/i18n/check-wording.test.ts` : mot trouvé, exception respectée, exception sans raison, clé d'exception inconnue, format `::warning::` en CI, codes de sortie du contrat.
- [X] T005 [US5] Écrire `src/i18n/wording.ts` (motifs, conseils, exceptions avec leur raison, tirés de la charte) et `scripts/i18n/check-wording.ts`, puis le script `check:wording` de `package.json`. Les textes gardés ou écrits par le propriétaire qui emploient un mot écarté entrent dans les exceptions. Dépend de T002 et T004.
- [X] T006 [US5] Ajouter l'étape `check:wording` à `.github/workflows/ci.yml` et à `verify` dans `package.json`. Elle avertit sans bloquer. Dépend de T005.
- [X] T007 [US5] Refaire les images de partage `src/app/opengraph-image.png` et `src/app/twitter-image.png` avec `pnpm exec tsx scripts/og/render.ts`, car elles contiennent `home.description` et `home.privacy`, puis les regarder.
- [X] T008 [US5] Relire la page de confidentialité, ancienne et nouvelle version, information par information (FR-016), avec `privacy.*` de `src/i18n/messages/fr.json`. Consigner le tableau dans `specs/016-textes-clairs/controles.md`.

---

## Phase 4: User Story 1 - Comprendre le calcul en une lecture (P1) 🎯 MVP — lot A

**Goal**: les sujets clés et le pourcentage sont expliqués avec les mêmes mots partout.

**Independent Test**: lire l'écran des sujets et l'en-tête des résultats ; la règle est la même et le sens de 0, 50 et 100 % est donné.

- [X] T009 [US1] Ajouter `results.header.scale` à `src/i18n/messages/fr.json` et l'afficher dans `src/ui/ResultsHeader/ResultsHeader.tsx`, après la règle des sujets clés et avant le lien vers la Méthodologie. Mettre à jour `ResultsHeader.test.tsx` et `ResultsHeader.stories.tsx`, dont 320 px (R9).
- [X] T010 [US1] Comparer chaque texte `methodology.scoring.*`, `methodology.selection.*` et `methodology.coverage.*` au code de `src/core` et de `src/lib/results/place.ts` (FR-003). Consigner clé, règle dans le code et conclusion dans `specs/016-textes-clairs/controles.md`. Un écart se signale à l'agent principal ; un texte du propriétaire n'est pas modifié sans lui.

---

## Phase 5: User Story 2 - Dire « neutre » ou « sans avis » (P1) — lot A

**Goal**: « Neutre » est une réponse et « Sans avis » passe la question.

**Independent Test**: choisir « Sans avis, passer la question » : la réponse enregistrée est `skipped`, et la question ne compte pour aucun candidat.

- [X] T011 [US2] Vérifier que les nouveaux libellés de `ui.likert.neutral`, `ui.likert.skip` et `questionnaire.questions.hint` s'affichent dans `src/ui/LikertChoice` et `src/ui/QuestionCard`, sans débordement à 320 px. Mettre à jour leurs stories. Les valeurs `0` et `'skipped'` ne changent pas (FR-006).
- [X] T012 [US2] Compléter `e2e/questionnaire.spec.ts` : aide visible dès la première question, « Neutre » sans « sans avis », « Sans avis » enregistré comme question passée, et reprise d'un questionnaire commencé avant le changement sans conversion des réponses neutres.
- [X] T013 [US2] Contrôles du lot A : lint, types, tests unitaires, stories en clair et en sombre, `check:wording`, `build:e2e` et parcours. Le rejeu des liens de toutes les versions publiées donne les mêmes scores et les mêmes rangs (SC-004). Aucun fichier de `src/core` ne change.

---

## Phase 6: User Story 3 - Comprendre les termes techniques (P1) — lots B, C et E

**Goal**: un terme technique se voit, s'ouvre et a une définition sourcée.

**Independent Test**: chaque terme de l'inventaire ouvre sa définition ou figure parmi les termes écartés, avec un motif.

### Lot B : surlignage

- [X] T014 [P] [US3] Ajouter à `src/ui/tokens.test.ts` le contraste du couple `--color-accent` et `--color-accent-soft`, à 3:1 au moins dans les deux thèmes, et à `src/ui/DefinedTerm/DefinedTerm.test.tsx` les exigences du contrat : fond, trait plein, couleur du texte inchangée.
- [X] T015 [US3] Surligner le terme dans `src/ui/DefinedTerm/DefinedTerm.tsx` : fond `accent-soft`, trait plein `accent`, `box-decoration-break: clone`. Passer les tokens d'épaisseur et de décalage à 2 px et 0,2 em dans `src/ui/tokens.css`. Les comportements ne changent pas (FR-009a). Dépend de T014.
- [X] T016 [US3] Compléter `src/ui/DefinedTerm/DefinedTerm.stories.tsx` : terme coupé sur deux lignes à 320 px, deux termes dans un énoncé, thème sombre. Vérifier aussi `QuestionCard` et `QuestionDetail`, seuls autres écrans où un terme s'ouvre, et qu'aucun autre élément d'un énoncé n'emploie ce rendu. Regarder les captures.
- [X] T017 [US3] Mettre à jour la ligne « Repère (FR-016) » de `specs/009-couverture-definitions/contracts/defined-term-ui.md`, avec un renvoi vers la 016. Ajouter à `e2e/glossary.spec.ts` le contrôle du surlignage et du trait.

### Lot C : recherche et rédaction du second lot

- [X] T018 [US3] Inventaire des termes techniques des énoncés de la v8, des deux questions ajoutées par la v9 et de la question 171, dans `data/relectures/2026-12-27-glossaire-2.md` : chaque terme est à définir, déjà défini, ou écarté avec un motif (FR-007).
- [X] T019 [P] [US3] Groupe 1, recherche et rédaction : prestations sociales non contributives, cotisations sociales, allègements de cotisations sociales, prélèvements obligatoires, impôts de production, bénéfices exceptionnels, retraite par capitalisation, revenu national brut.
- [X] T020 [P] [US3] Groupe 2, recherche et rédaction : référendum sur un texte de loi, agences et opérateurs de l'État, commandement intégré de l'OTAN, marché européen de l'électricité, EPR2, petits réacteurs modulaires, métiers en tension, concession autoroutière.
- [X] T021 [P] [US3] Groupe 3, à définir seulement si une source institutionnelle le permet et si le terme gêne la lecture : accords de libre-échange, peines alternatives, aide active à mourir, instruction en famille, titre de séjour, logiciels libres, signes religieux ostensibles, reconnaissance faciale en temps réel.
- [X] T022 [US3] Réunir les trois groupes dans `data/corpus/glossaire.yaml` (`status: draft`, `author: claude`) et dans le dossier de relecture. Reprendre mot pour mot les sept définitions retenues (n° 161 à 167, FR-009b). Dépend de T018 à T021.
- [X] T023 [US3] Contrôle par script : 280 caractères au plus, formes retrouvées dans les énoncés, aucun conflit de forme, sources sur un domaine de `institutionalDomains`, liens ouverts, fichier publié sous 30 Kio. Dépend de T022.

### Lot E : relecture et publication

- [X] T024 [US3] Relecture par un agent qui n'est pas l'auteur : il reçoit les termes et les sources, sans les raisons de l'auteur. Il ouvre chaque source et juge l'exactitude, la neutralité (FR-009) et la clarté, y compris pour les sept définitions réécrites. Résultat dans `data/relectures/2026-12-27-glossaire-2.md`. Dépend de T023.
- [X] T025 [US3] Corriger ou écarter chaque terme refusé, le faire relire à nouveau, puis passer les termes validés à `reviewed` au nom d'adrien (validation automatisée au-delà de dix éléments). Dépend de T024.
- [X] T026 [US3] `pnpm data:glossary`, `pnpm data:validate`, tests unitaires et rejeu des liens. `public/data/glossary.json` est le seul fichier publié qui change. Dépend de T025.

---

## Phase 7: User Story 4 - Choisir son mode en connaissance de cause (P2) — lot D

**Goal**: chaque mode annonce combien de candidats il classe pour les sujets choisis.

**Independent Test**: comparer les nombres de l'écran à `ranked.byTriple` du rapport de couverture.

**⚠️ Commence après le lot A : les deux modifient `fr.json`.**

- [ ] T027 [P] [US4] Test `src/lib/questionnaire/mode-options.test.ts` : pour chaque combinaison de trois sujets de la dernière version publiée, les deux nombres sont égaux à `ranked.byTriple` de son rapport `data/reports/couverture-v<N>.json` (SC-005). La version est lue dans `public/data/versions.json`.
- [ ] T028 [US4] Fonction pure `modeOptions(bank, selections)` dans `src/lib/questionnaire/mode-options.ts`, avec `rankedCandidates` du cœur (R5). Dépend de T027.
- [ ] T029 [US4] Ajouter `rankedCount` et `candidateCount` à `ModeOption`, et leur affichage dans `src/ui/ModeChoice/ModeChoice.tsx`, à l'intérieur de la description accessible. Ajouter `ui.modeChoice.ranked` à `fr.json`. Tests et stories du contrat : nombres différents, égaux, un seul candidat classé, 320 px, thème sombre.
- [ ] T030 [US4] Brancher `modeOptions` dans `src/app/questionnaire/mode/page.tsx` et afficher `questionnaire.mode.rankedNote` une seule fois, sous les deux cartes. Aucun candidat n'est nommé et aucun mode n'est mis en avant (FR-011). Dépend de T028 et T029.
- [ ] T031 [US4] Compléter `e2e/questionnaire.spec.ts` : les nombres affichés sont ceux du cœur et suivent un changement de sujet.

---

## Phase 8: Polish

- [ ] T032 Réunir les branches A, B, C et D dans une branche locale de contrôle, puis lancer tous les contrôles de `quickstart.md`, parcours compris.
- [ ] T033 Parcourir les sept scénarios de `quickstart.md` à l'écran, en clair et en sombre, à 320 px et en bureau. Consigner le résultat dans `specs/016-textes-clairs/controles.md`.
- [ ] T034 Test avec cinq personnes, par le propriétaire : SC-001, SC-002 et SC-006.

## Dependencies & Execution Order

```text
Lot A : T001 → T002 → T003 à T008 → T009, T010 → T011 à T013 ─→ Lot D : T027 → T028, T029 → T030 → T031 ─┐
Lot B : T014 → T015 → T016 → T017 ──────────────────────────────────────────────────────────────────────┼→ T032 → T033 → T034
Lot C : T018 à T021 → T022 → T023 → Lot E : T024 → T025 → T026 ─────────────────────────────────────────┘
```

- US5, US1 et US2 partagent `fr.json` : un seul agent les réalise, dans cet ordre.
- US3 ne dépend d'aucune autre histoire. Le surlignage (B) et le glossaire (C, E) se livrent séparément.
- US4 attend le lot A.

## Parallel Example

```text
Agent 1 (Sonnet) : lot A, T001 à T013
Agent 2 (Opus)   : lot B, T014 à T017
Agents 3 à 5 (Sonnet) : lot C, T019, T020, T021, chacun dans son fichier de travail
Agent 6 (Opus, après eux) : lot E, T024
```

## Implementation Strategy

1. **MVP** : le lot A, qui répond aux retours sur la règle des sujets clés (US1), à la réponse neutre (US2) et aux textes obscurs (US5).
2. Les lots B et C se fusionnent dès qu'ils sont prêts, dans n'importe quel ordre.
3. Le lot D se fusionne après A.
4. Le lot F suit la livraison de la 016 et de la 017, avec la v9 (PR #84).
