---

description: "Liste des tâches — 011 Programmes publiés, thème Exemplarité et rendu en radar"
---

# Tasks: Programmes publiés, thème Exemplarité et rendu en radar

**Input**: Design documents from `/specs/011-programmes-exemplarite-radar/`

**Prerequisites**: plan.md, spec.md, research.md (R1–R16), data-model.md, contracts/ (corpus-files, published-dataset, validation-rules, core-api, ui-components), quickstart.md

**Tests**: requis. La constitution (V) impose une règle = un fichier = un test = une fixture de violation, et le plan liste les tests attendus : propriétés des règles 5, bijection du codec avec bloc, score indépendant du bloc, `exemplarityReport`, rejeu v1 à v7, règles `PERIM`, `PROG`, `EXEM-*`, contrôles de publication, `data:perimetre`, `RadarChart`, `ExemplarityPanel`, e2e. Vitest se lance avec `</dev/null`.

**Organization**: trois incréments publiables séparément (R15). Incrément 1 : US1 (périmètre) puis US2 (priorité du programme). Incrément 3 : US3 (Exemplarité), code et fixtures fictives d'abord, données réelles seulement après la porte juridique R16. Incrément 2 : US4 (radar), vue seule, indépendante de tout le reste ; elle peut être menée en parallèle dès la fin de la phase 1.

**Garde-fous valables pour toutes les tâches** :

- la fixture de rejeu v5 (T002) est committée **avant** toute modification de `src/core/selection`, `src/core/bank`, `src/core/codec` ou `src/core/score` ;
- `public/data/versions/1` à `5` ne changent jamais (`PUB-IMMUTABLE`) ; score, codec, format de lien et `LINK_FORMAT_VERSION` ne changent pas (FR-021, R11) ;
- jamais de `pnpm data:extract` (payant) : positions, éléments et questions sont rédigés en session par l'agent ;
- le sous-agent `french-political-source-researcher` n'écrit jamais dans `data/corpus/positions/` ni `data/corpus/exemplarite/` (contrat 008) ;
- seuls les éléments relus par adrien (`reviewed`) sont publiés ; l'agent ne passe jamais lui-même un élément en `reviewed` ;
- **dépôt public** : aucune donnée réelle d'Exemplarité (élément de parcours, source `fait_judiciaire`, journal nominatif) n'est commitée avant la relecture juridique consignée (T068, R16) ; les tests et stories n'utilisent que des personnes fictives ; aucune condamnation amnistiée, réhabilitée ou effacée n'est jamais écrite (R9) ;
- `data:validate` ne lit aucune horloge : toute règle dépendant de la date est un contrôle de `data:publish` (R3) ;
- données (revues, programmes, questions, éléments) en PR séparées du code ;
- aucun son audible dans les vérifications au navigateur.

## Format: `[ID] [P?] [Story] Description`

- **[P]** : parallélisable (fichiers différents, aucune dépendance sur une tâche inachevée)
- **[Story]** : user story concernée (US1 à US4)

---

## Phase 1: Setup — base à jour et rejeu v5 figé

**Purpose**: partir de `main` après les PR #42 (010, banque cœur) et #43 (Villepin), et figer les résultats de la v5 avant de toucher au cœur.

- [X] T001 `main` (PR #42, #43 et suivantes, jusqu'à #63) fusionné dans la branche le 2026-12-21 ; 17 candidats `declared` (Ruffin et Tondelier retirés).
- [X] T002 Produire `src/lib/results/replay-v7.fixture.json` avec `pnpm tsx scripts/results/replay-fixture.ts --version 7` (v7 est la version courante ; v5 et v6 avec `--allow-older` si la garde du script le permet) et committer ces fixtures seules, avant toute autre tâche du cœur.
- [X] T003 Ajouter les versions figées en T002 à la liste `VERSIONS` de `src/lib/results/replay.test.ts` ; `pnpm vitest run src/lib/results </dev/null` vert. Dépend de T002.
- [X] T004 [P] Épingler sur `public/data/versions/5/main.json` les audits qui lisent « la version courante » (`src/core/selection/balanced.audit.test.ts`, `src/core/selection/coverage-audit.test.ts`), sans changer leurs assertions, pour qu'ils restent valides après les publications 011. Dépend de T001.

**Checkpoint**: base verte, rejeux v1 à v7 figés et testés.

---

## Phase 2: Foundational — revue de périmètre et statut de programme dans le corpus (bloquant pour US1 et US2)

**Purpose**: schémas, chargement du corpus et contrôles de publication communs. US1 et US2 en dépendent ; US3 réutilise `lastArbitratedReview` et le cadre des contrôles ; US4 n'en dépend pas.

**⚠️ CRITICAL**: aucune tâche de US1 ou US2 ne commence avant la fin de cette phase.

- [X] T005 [P] Créer `scripts/data/lib/schema/perimetre.ts` : schéma Zod d'une revue de périmètre (data-model § 2 ; `id` jour, `period { from, to }`, `author`, `journal`, `items[] { person, kind: declaration | withdrawal | uncertain, at, source, decision? { by, at, outcome: accepted | rejected | deferred, note } }`, `programmes[] { candidate, result: unchanged | detected | updated | withdrawn, source?, checkedAt }`, `arbitratedAt?`, `arbitratedBy?`) et du fichier (liste). L'exporter depuis `scripts/data/lib/schema/index.ts`.
- [ ] T006 [P] Étendre `scripts/data/lib/schema/candidates.ts` d'un bloc facultatif `programme` (data-model § 1 : `status`, `checkedAt`, `source?`, `publishedAt?`, `scope?: full | partial`, `history[] { status, at, source?, note }`) ; les exigences conditionnelles (`published` ⇒ `source`, `publishedAt`, `scope`) sont dans le schéma, la présence pour les déclarés est vérifiée par `PROG` (T017).
- [ ] T007 [P] Ajouter à `scripts/data/lib/schema/research.ts` le schéma de la matrice de relevé `data/recherche/programmes/<candidat>.yaml` (data-model § 3 : `candidate`, `source`, `journal`, `questions[] { question, status: traite | non_traite, locator?, quote? }`, `traite` ⇒ `locator` et `quote`).
- [ ] T008 Charger dans `scripts/data/lib/corpus.ts` le fichier `data/corpus/revues-perimetre.yaml` (absent = liste vide) et les matrices `data/recherche/programmes/*.yaml` (absentes = aucune) ; les exposer dans le contexte de validation (`scripts/data/lib/context.ts`). Les scripts qui réécrivent ces fichiers préservent l'en-tête et les commentaires (PR #20). Dépend de T005, T007.
- [ ] T009 Ajouter à `scripts/data/lib/schema/schema.test.ts` un cas conforme et un cas refusé par champ de T005 à T007 (revue sans `period`, `decision.outcome` inconnu, programme `published` sans `scope`, matrice `traite` sans `quote`). Dépend de T005, T006, T007.
- [X] T010 Créer `scripts/data/lib/perimetre.ts` : `lastArbitratedReview(reviews)` (dernière revue avec `arbitratedAt`, ou `null`), `declaredAt(corpus, date)` (déclarés à une date), `openUncertain(reviews)` (cas `deferred` non résolus) ; tests dans `scripts/data/lib/perimetre.test.ts`. Dépend de T008.
- [X] T011 Créer `scripts/data/lib/publish/checks.ts` : type `PublishCheck = { code, run(ctx, publishedAt) → violations[] }`, exécution de tous les contrôles avant toute écriture dans `scripts/data/publish.ts` (refus avec un message par violation, rien d'écrit, y compris en `--dry-run` qui liste les refus) ; tests dans `scripts/data/lib/publish/checks.test.ts` avec un contrôle factice. Dépend de T008.

**Checkpoint**: le corpus lit revues et matrices ; `data:publish` sait refuser avant d'écrire.

---

## Phase 3: User Story 1 - Ne voir que les candidats déclarés, et savoir sur quoi repose leur profil (Priority: P1) 🎯 MVP

**Goal**: une revue de périmètre datée et arbitrée, sa fraîcheur imposée à la publication, un statut de programme vérifié pour chaque déclaré, affiché sur la fiche avec la répartition des positions par niveau de preuve.

**Independent Test**: quickstart, incrément 1, étapes 1 à 4 et 6 : `data:perimetre propose|report`, `PERIM`/`PROG` sur fixtures, refus `PERIM-FRESH` à J+31, fiche « programme publié / non publié » avec répartition égale aux comptes `p`/`l`/`d` de `main.json`, retirés visibles seulement sur la Méthodologie.

### Tests for User Story 1

- [ ] T012 [P] [US1] Fixtures de violation `data/fixtures/violations/PERIM/` (revues non triées, `period.from` ≠ `to` précédent, journal inconnu, revue arbitrée avec un élément sans `decision`, `programmes` qui omet un déclaré) et test `scripts/data/lib/rules/PERIM.test.ts` : chaque fixture produit exactement la violation attendue, le corpus réel n'en produit aucune.
- [ ] T013 [P] [US1] Fixtures `data/fixtures/violations/PROG/` (déclaré sans `programme`, `published` dont la source n'est pas de `kind: programme`, `publishedAt` > `checkedAt`, `checkedAt` antérieur au `period.to` de la dernière revue arbitrée) et test `scripts/data/lib/rules/PROG.test.ts`.
- [ ] T014 [P] [US1] Test `scripts/data/perimetre.test.ts` : `propose --date` ajoute en fin de fichier une revue non arbitrée (`period.from` = `to` précédent, une ligne `programmes` par déclaré, `items` pré-remplis depuis `data/recherche/personnalites.yaml` pour la période), conserve l'en-tête ; un second `propose` sort en erreur ; `report` affiche l'âge de la dernière revue arbitrée, les cas incertains ouverts et les programmes à revérifier.
- [ ] T015 [P] [US1] Tests dans `scripts/data/publish.test.ts` : `PERIM-FRESH` refuse sans revue arbitrée et à `publishedAt` − `arbitratedAt` = 31 jours, accepte à 30 ; le jeu publié ne contient que des `declared` dans `candidates` et les retirés dans `withdrawn` (non-régression FR-001, R2) ; `candidates[].programme`, `programmeCheckedAt` et `perimeterReviewedAt` sont publiés conformément au contrat.
- [ ] T016 [P] [US1] Tests `src/lib/results/view-model.test.ts` : `evidenceMix(dataset, candidateId)` renvoie, globalement et par thème, les comptes `p`/`l`/`d` des cellules non nulles de `positions` (exemple chiffré sur `src/core/dataset/fixture.ts`).

### Implementation for User Story 1

- [ ] T017 [US1] Créer `scripts/data/lib/rules/PERIM.ts` et `scripts/data/lib/rules/PROG.ts` (partie candidats ; la partie matrice est T030) selon `contracts/validation-rules.md`, sans horloge, et les inscrire dans `scripts/data/lib/rules/index.ts`. Dépend de T010, T012, T013.
- [ ] T018 [US1] Créer `scripts/data/perimetre.ts` (`propose [--date]`, `report`, aide, codes de sortie) avec `scripts/data/lib/cli.ts`, et ajouter `"data:perimetre": "tsx scripts/data/perimetre.ts"` à `package.json`. Dépend de T010, T014.
- [ ] T019 [US1] Contrôle `PERIM-FRESH` dans `scripts/data/lib/publish/checks.ts`, branché dans `scripts/data/publish.ts`. Dépend de T011, T015.
- [ ] T020 [US1] Étendre `src/core/dataset/types.ts` (`PublishedCandidate.programme?`, `programmeCheckedAt?`, `MainDataset.perimeterReviewedAt?`) et `src/core/dataset/schema.ts` (champs facultatifs, `programme` `null` ou objet `{ publishedAt, url, title, scope }`) ; cas conformes et refusés dans `src/core/dataset/schema.test.ts` ; versions 1 à 7 toujours acceptées.
- [ ] T021 [US1] Publier `candidates[].programme` (URL et titre lus dans le registre des sources), `programmeCheckedAt` et `perimeterReviewedAt` dans `scripts/data/lib/publish/build.ts`. Dépend de T019, T020.
- [ ] T022 [US1] Ajouter `evidenceMix` à `src/lib/results/view-model.ts` (aucune donnée nouvelle publiée, R4). Dépend de T016, T020.
- [ ] T023 [US1] Chaînes dans `src/i18n/messages/fr.json` : « Programme publié le {date} », « Programme non publié (vérifié le {date}) », « programme partiel », libellés de répartition (programme, livre ou plateforme, déclaration ou vote), section Méthodologie « Périmètre des candidats » et « Statut des programmes ».
- [ ] T024 [US1] Fiche candidat des résultats (`src/app/resultats/ResultsApp.tsx`) et page `src/app/methodologie/candidats/[id]/page.tsx` : indicateur de programme (lien vers le programme) et répartition par niveau de preuve, globale et par thème, avec les composants existants (`Notice`, `EvidenceBadge`, `Card`) et les tokens. Dépend de T021, T022, T023.
- [ ] T025 [US1] Page `src/app/methodologie/page.tsx` : date de la dernière revue de périmètre (`perimeterReviewedAt`), liste des déclarés, retirés (seul endroit où ils apparaissent), statut des programmes et niveaux de preuve (FR-022, partie périmètre et programmes). Dépend de T021, T023.
- [ ] T026 [US1] e2e `e2e/methodology.spec.ts` et `e2e/results.spec.ts` : fiche avec « programme publié » et « non publié » (fixture `e2e/fixtures/`), répartition affichée, retiré absent du questionnaire et des résultats mais présent sur la Méthodologie, 320 px sans défilement horizontal. Dépend de T024, T025.

### Data for User Story 1 (PR de données séparée)

- [ ] T027 [US1] Campagne de la première revue de périmètre (agent, méthode 008) : journal `data/recherche/journaux/<date>-revue-perimetre.{md,yaml}` (`mode: GLOBAL_ENRICHMENT`), `pnpm data:perimetre propose --date <date>` (`period.from` = 2026-11-08), éléments sourcés (déclarations, retraits, incertains depuis le registre arbitré de 002), vérification du programme de chacun des 19 déclarés et bloc `programme` initial (avec `history`) dans `data/corpus/candidates.yaml` ; sources `programme` enregistrées par `pnpm data:source fetch`. Dépend de T017, T018.
- [ ] T028 [US1] Arbitrage de la revue par adrien (`decision` par élément, `arbitratedAt`, `arbitratedBy`) — validation interactive si ≤ 10 éléments, sinon validation par l'agent comme adrien après vérification indépendante ; changements de statut retenus reportés dans `candidates.yaml` et `personnalites.yaml` ; `pnpm data:validate` vert ; PR de données. Dépend de T027.

**Checkpoint**: US1 complète — `data:publish --dry-run` passe `PERIM-FRESH`, les fiches montrent le statut de programme et la répartition.

---

## Phase 4: User Story 2 - Positions tirées du programme en priorité (Priority: P1)

**Goal**: un programme détecté ouvre une mission de relevé consignée dans une matrice ; chaque question `traite` a une position relue de niveau `programme` ; toute divergence avec une position relue antérieure est consignée, signalée et affichée, jamais écrasée.

**Independent Test**: quickstart, incrément 1, étape 5 : sur une fixture de programme publié, une question `traite` sans position `programme` relue fait refuser `data:publish` (`PROG-PRIORITY`) ; une position `programme` divergente porte `divergence`, un signalement `open`, et la fiche affiche « Position antérieure divergente ».

### Tests for User Story 2

- [ ] T029 [P] [US2] Compléter `data/fixtures/violations/PROG/` et `scripts/data/lib/rules/PROG.test.ts` : matrice dont la `source` diffère de `programme.source`, entrée `traite` sans `locator` ni `quote`.
- [ ] T030 [P] [US2] Tests du champ `divergence` dans `scripts/data/lib/positions.test.ts` et `scripts/data/lib/schema/schema.test.ts` : refusé si `evidence` ≠ `programme` ou si `previous.value` = `value` ; `signal` doit exister dans `data/recherche/signalements.yaml` (`RECH-SIGNAL` / `REF-EXISTS`, fixture `data/fixtures/violations/REF-EXISTS-divergence/`).
- [ ] T031 [P] [US2] Tests `PROG-PRIORITY` dans `scripts/data/publish.test.ts` : refus pour un programme publié sans matrice, pour une matrice qui ne couvre pas toute la banque cœur et la banque active, pour une question `traite` dont la seule position relue est `declaration_vote` ; acceptation quand la position `programme` est relue ; `divergence` publiée dans `candidates/<id>.json` avec ses sources ajoutées à `sources`.
- [ ] T032 [P] [US2] Test `src/ui/PositionCard/PositionCard.test.tsx` : avec `divergence`, encadré « Position antérieure divergente » (valeur, niveau, sources, note) ; sans, aucun encadré ; story correspondante dans `PositionCard.stories.tsx`.

### Implementation for User Story 2

- [ ] T033 [US2] Champ `divergence` dans `scripts/data/lib/schema/positions.ts` et contrôles associés dans `scripts/data/lib/positions.ts` ; partie matrice de `scripts/data/lib/rules/PROG.ts`. Dépend de T029, T030.
- [ ] T034 [US2] Contrôle `PROG-PRIORITY` dans `scripts/data/lib/publish/checks.ts` (couverture de la banque cœur `data/corpus/banque-coeur.yaml` et de la banque active `scripts/data/lib/publish/active-bank.ts`) ; publication de `divergence` dans les fichiers détail (`scripts/data/lib/publish/build.ts`) ; type `PublishedPosition.divergence?` dans `src/core/dataset/types.ts` et `schema.ts`. Dépend de T031, T033.
- [ ] T035 [US2] `pnpm data:perimetre report` liste, pour chaque programme `published`, les questions de la banque cœur et de la banque active absentes de sa matrice (mission de relevé ouverte, FR-007). Dépend de T018, T033.
- [ ] T036 [US2] `scripts/data/review.ts` affiche, avant une position portant `divergence`, la position précédente et la note, et rappelle que le signalement doit être résolu ; test dans `scripts/data/review.test.ts`. Dépend de T033.
- [ ] T037 [US2] `src/ui/PositionCard/PositionCard.tsx` : encadré de divergence (tokens, i18n « Position antérieure divergente ») ; affichage sur la fiche des résultats et sur `src/app/methodologie/candidats/[id]/page.tsx`. Dépend de T032, T034.
- [ ] T038 [P] [US2] Rubrique « Relevé de programme » dans `.claude/skills/french-political-source-research/` (lecture intégrale, matrice question par question, citation localisée, divergence signalée, méthode 008 inchangée sans programme — FR-008).

### Data for User Story 2 (conditionnelle, PR de données séparée)

- [ ] T039 [US2] Pour chaque candidat dont la revue T027/T028 a constaté un programme publié : journal `<date>-<candidat>-programme`, matrice `data/recherche/programmes/<candidat>.yaml` complète, positions `programme` écrites `draft` dans `data/corpus/positions/<candidat>.yaml` (avec `divergence` et signalement `POSITION_REVIEW` si elles contredisent une position relue), relecture par `pnpm data:review` (adrien). Sans programme publié à la date de reprise : consigner « aucune mission » dans le journal de revue et passer. Dépend de T028, T033, T035.

**Checkpoint**: incrément 1 complet (US1 + US2), publiable en règles 4 (T086).

---

## Phase 5: User Story 3 - Le thème Exemplarité, sourcé et présenté à part (Priority: P1)

**Goal**: thème `exemplarite` hors score, éléments de parcours attestés et relus, au moins 6 questions neutres en bloc final facultatif (règles 5), rubrique qui confronte exigences et faits par critère, sans total ni classement.

**Independent Test**: quickstart, incrément 3 : tests du cœur (règles 5, codec, score indépendant du bloc, `exemplarityReport`), fixtures `EXEM-*` (dont les trois cas obligatoires d'`EXEM-ACT`), publication sur fixtures fictives (éléments clos absents, `EXEM-JOURNAL`, `EXEM-LEGAL`), e2e `exemplarite` (bloc ignoré puis répondu, présomption d'innocence, « aucun fait judiciaire relevé à la date du … », lien partagé identique).

**Porte R16** : T040 à T067 n'utilisent que des données fictives et peuvent avancer sans la relecture juridique ; T069 (questions, qui ne nomment personne) et T070 (méthode) aussi ; seule T071 (données réelles) attend T068.

### Tests for User Story 3 — cœur

- [X] T040 [P] [US3] Tests `src/core/bank/bank.test.ts` : `selectionRules` 5 accepté, `BankVersion.exemplarity` (questions avec `index`, éléments par candidat) ; erreurs `exemplarity-mismatch`, `exemplarity-unknown-candidate`, `exemplarity-bad-criterion` ; bloc vide avant les règles 5. Fixture fictive en règles 5 dans `src/core/bank/fixtures.ts` et `src/core/dataset/fixture.ts`.
- [X] T041 [P] [US3] Propriétés fast-check dans `src/core/selection/select.test.ts` : `selectQuestions(bank5, m, p).items` = `selectQuestions(bank4, m, p).items` pour une banque identique hors bloc ; `exemplarity` ne dépend ni du mode ni des priorités ; ordre canonique ; déterminisme ; `selectionSize` = `items.length + exemplarity.length` ; snapshot des règles 1 à 4 inchangé.
- [X] T042 [P] [US3] Propriétés dans `src/core/codec/codec.test.ts` : bijection `decode(encode(s)) = s` en règles 5 avec bloc répondu, partiel et ignoré (`unanswered`) ; longueur `5 + ⌈3n/8⌉ + 1` avec `n = selectionSize` ; rejeu v1 à v7 inchangé octet pour octet.
- [X] T043 [P] [US3] Propriété dans `src/core/score/properties.test.ts` : pour tout état en règles 5, remplacer n'importe quelle réponse du bloc ne change aucun champ du `Scoreboard`.
- [X] T044 [P] [US3] Tests `src/core/exemplarity/exemplarity.test.ts` : `strengthOf` (définitive → forte, sinon faible) ; `requirementOf` selon la polarité (`+` : 1 ou 2 ; `−` : −1 ou −2 ; neutre, désaccord, passée, non répondue → `null`) ; inverser polarité et réponse donne la même exigence ; `matchesCriterion` (`all` et listes) ; `exemplarityReport` : ordre alphabétique (collation `fr`) indépendant des réponses politiques, `matches[i].elementIds` ⊆ éléments qui satisfont le critère, `blockUnanswered`, **aucun champ numérique agrégé** (test de forme sur l'objet) ; exemples chiffrés de `src/core/exemplarity/examples.ts` ; perf < 1 ms pour 25 × 20 × 12.

### Implementation for User Story 3 — cœur

- [X] T045 [US3] Listes fermées `EX_CATEGORIES`, `EX_STAGES`, `EX_DOMAINS`, `EX_SOURCE_NATURES`, `EX_OUTCOMES` et types `PublishedExemplarity`, `PublishedExElement`, `selectionRules?: 2 | 3 | 4 | 5` dans `src/core/dataset/types.ts` ; schéma dans `src/core/dataset/schema.ts` (bloc présent si et seulement si règles 5, clés de `elements` ⊆ `candidates`, aucun thème `exemplarite` dans `themes`) ; cas dans `src/core/dataset/schema.test.ts` ; export depuis `src/core/index.ts`. Dépend de T040.
- [X] T046 [US3] `src/core/bank/bank.ts` : règles 5, `BankExemplarityQuestion`, `BankVersion.exemplarity`, nouveaux `BankErrorCode`. Dépend de T045.
- [X] T047 [US3] `src/core/selection/select.ts` et `types.ts` : `Selection.exemplarity`, `selectionSize` ; la sélection politique reste exactement celle des règles 4. Dépend de T041, T046.
- [X] T048 [US3] `src/core/codec/` (`encode.ts`, `decode.ts`, `payload.ts`) : longueur attendue tirée de `selectionSize` ; format inchangé. `src/core/score/score.ts` : ne lit que les `items.length` premières réponses. Dépend de T042, T043, T047.
- [X] T049 [US3] Créer `src/core/exemplarity/` (`index.ts`, `exemplarity.ts`, `examples.ts`) selon `contracts/core-api.md`, pur, sans horloge ; exporter depuis `src/core/index.ts` ; mettre à jour `src/core/README.md`. Dépend de T044, T046, T047.

### Tests for User Story 3 — données et publication

- [X] T050 [P] [US3] Fixtures et test `EXEM-SCHEMA` (`data/fixtures/violations/EXEM-SCHEMA/`, `scripts/data/lib/rules/EXEM-SCHEMA.test.ts`) : élément hors schéma, deux thèmes `kind: exemplarite`, candidat différent du nom du fichier, `reviewed` sans champs de relecture, `reviewedHash` périmé.
- [X] T051 [P] [US3] Fixtures et test `EXEM-STAGE` : `condamnation_definitive` avec un autre stade, `procedure_en_cours` au stade `condamnation_definitive`, `soutien_condamne` avec `stage` ou sans `support`, `outcome` sur une condamnation définitive.
- [X] T052 [P] [US3] Fixtures et test `EXEM-ACT`, dont les trois cas obligatoires (US3 4) : enquête rapportée par une seule source de presse sans communiqué → refus ; enquête avec `officialAnnouncement` appuyé d'un communiqué du parquet → acceptée ; deux articles de presse du même domaine enregistrable → refus ; plus : annonce appuyée sur la presse sans `quote`, `supported.source` qui n'est pas une `decision`, source d'un autre `kind` que `fait_judiciaire`, source `fait_judiciaire` citée par une position, domaine agrégateur.
- [X] T053 [P] [US3] Fixtures et test `EXEM-QUESTION` : moins de 6 questions actives, question à deux thèmes, `criterion` vide, `principle` absent, polarités déséquilibrées sous `thresholds.polarityMin`, check-list de neutralité incomplète.
- [X] T054 [P] [US3] Tests de publication dans `scripts/data/publish.test.ts` (corpus fictif `data/fixtures/minimal/` étendu) : règles 5 et bloc publiés seulement si le thème `exemplarite` est actif avec ≥ 6 questions actives, sinon règles 4 sans bloc ; thème absent de `main.json.themes` ; éléments `draft` et avec `outcome` absents ; force, historique et champs de relecture absents ; `EXEM-FRESH`, `EXEM-JOURNAL` et `EXEM-LEGAL` refusent comme le contrat ; `PUB-BUDGET` respecté.

### Implementation for User Story 3 — données et publication

- [X] T055 [P] [US3] Schémas : `scripts/data/lib/schema/exemplarity.ts` (élément, data-model § 7, listes fermées importées de `src/core/dataset/types.ts`), `kind` dans `themes.ts`, `fait_judiciaire` dans `sources.ts`, `criterion` et `principle` dans `questions.ts` ; chargement de `data/corpus/exemplarite/*.yaml` et `data/corpus/questions/exemplarite.yaml` dans `scripts/data/lib/corpus.ts`. Dépend de T045.
- [X] T056 [US3] Règles `scripts/data/lib/rules/EXEM-SCHEMA.ts`, `EXEM-STAGE.ts`, `EXEM-ACT.ts`, `EXEM-QUESTION.ts`, inscrites dans `rules/index.ts` ; extension de `REF-EXISTS`, `ID-UNIQUE`, `SRC-AGGREGATOR` et `RECH-JOURNAL` aux nouveaux fichiers. Dépend de T050 à T053, T055.
- [X] T057 [US3] `scripts/data/lib/publish/exemplarity.ts` (construction du bloc, `checkedAt` par candidat = journal d'Exemplarité le plus récent) appelé par `build.ts` ; contrôles `EXEM-FRESH`, `EXEM-JOURNAL`, `EXEM-LEGAL` dans `checks.ts`. Dépend de T011, T049, T054, T056.
- [ ] T058 [US3] `scripts/data/review.ts` relit aussi `data/corpus/exemplarite/*.yaml` (mêmes champs, même `reviewedHash`) et affiche « vérifier : identité, stade actuel, absence d'amnistie » avant chaque élément ; `scripts/data/perimetre.ts report` liste les déclarés sans journal d'Exemplarité pour la dernière revue ; tests dans `review.test.ts` et `perimetre.test.ts`. Dépend de T055.

### Tests for User Story 3 — interface

- [X] T059 [P] [US3] Test `src/ui/ExemplarityPanel/ExemplarityPanel.test.tsx` : phrase permanente « n'entre pas dans le calcul de proximité » ; toute `procedure_en_cours` porte « Présumé innocent : aucune condamnation définitive. » (SC-004) ; sans élément « Aucun fait judiciaire relevé à la date du JJ/MM/AAAA. » ; exigences « Vous avez jugé important / très important : … » avec éléments ou « aucun fait relevé pour ce critère » ; bloc non répondu : faits seuls et bouton ; mode `results` en ordre alphabétique ; aucun lexique laudatif ou dépréciatif dans les chaînes (liste de mots interdits).
- [X] T060 [P] [US3] Tests `src/lib/results/view-model.test.ts` : `exemplarityView` transforme `ExemplarityReport` en `CandidateExemplarityView[]` (dates au format JJ/MM/AAAA, liens des sources, libellés de stade et de domaine).

### Implementation for User Story 3 — interface

- [X] T061 [US3] Chaînes `src/i18n/messages/fr.json` : rubrique, phrase hors score, présomption d'innocence, libellés de catégories, stades, domaines, natures de source, forces, intensités, écran « Questions d'Exemplarité (facultatif) », boutons « Répondre » / « Voir mes résultats », progression du bloc.
- [X] T062 [US3] Composant `src/ui/ExemplarityPanel/` (`ExemplarityPanel.tsx`, `index.ts`, stories : sans fait, condamnation définitive, procédure en cours, soutien, exigences avec et sans correspondance, bloc non répondu, 320 px, sombre) ; tokens neutres, `<details>` en mode `results` ; export depuis `src/ui/index.ts`. Dépend de T059, T061.
- [X] T063 [US3] `exemplarityView` dans `src/lib/results/view-model.ts`. Dépend de T049, T060.
- [X] T064 [US3] Questionnaire : après la dernière question politique d'une banque en règles 5, écran facultatif (dans `src/app/questionnaire/fin/page.tsx` ou une étape de `src/app/questionnaire/questions/page.tsx`, selon le parcours existant) ; questions du bloc avec `QuestionCard` ; `ProgressBar` indique le bloc séparément ; « Voir mes résultats » laisse le bloc en `unanswered` ; reprise sur le bloc depuis les résultats (`onAnswerBlock`). Dépend de T047, T061.
- [X] T065 [US3] Résultats (`src/app/resultats/ResultsApp.tsx`) : section `ExemplarityPanel` mode `results` après le classement (titre de niveau 2), mode `sheet` sur la fiche ; aucun indicateur dans le classement. Dépend de T062, T063, T064.
- [X] T066 [US3] Méthodologie `src/app/methodologie/page.tsx` : règles de l'Exemplarité (catégories, sources admises, actes refusés, retrait des éléments clos, présomption d'innocence, confrontation par critère avec les exemples de `src/core/exemplarity/examples.ts`) (FR-022). Dépend de T049, T061.
- [X] T067 [US3] e2e `e2e/exemplarite.spec.ts` sur jeu fictif (`e2e/fixtures/`) : mode court, écran facultatif, « Voir mes résultats » → faits seuls et bouton, lien encodant le bloc en `unanswered` ; mode complet, bloc répondu → exigences et correspondances ; « Présumé innocent » ; « Aucun fait judiciaire relevé à la date du … » ; lien partagé ouvert dans un nouvel onglet → même rubrique et même classement politique ; 320 px. Dépend de T065, T066.

### Data for User Story 3 (PR de données séparées)

- [ ] T068 [US3] **Porte R16 (propriétaire, relecture externe)** : relecture juridique de la méthode (catégories, sources admises, formulations, retrait, historique git d'un dépôt public), consignée dans `data/relectures/<date>-exemplarite-juridique.md`. Sans elle, l'incrément 3 s'arrête au code et aux fixtures fictives. À trancher aussi : `public/data/versions/<n>/main.json` est immuable et public, donc un fait retiré de l'affichage (relaxe, réhabilitation) resterait lisible dans l'ancien fichier et dans l'historique git ; aucune publication en règles 5 avant cette réponse. **Dossier prêt le 2026-12-22** : `docs/exemplarite-dossier-juridique.md` (16 questions). Il ajoute un point absent de la spec, le droit même de tenir des données de condamnation (RGPD art. 10, loi Informatique et Libertés art. 46 et 80). Reste au propriétaire : le faire relire.
- [X] T069 [US3] Thème `exemplarite` (`kind: exemplarite`, `status: draft` tant que T071 n'est pas fusionnée, pour que `data:publish` reste en règles 4) dans `data/corpus/themes.yaml` ; au moins 6 questions dans `data/corpus/questions/exemplarite.yaml` (principes de FR-015, polarités équilibrées, `criterion`, `principle`, check-list de neutralité) ; relecture de neutralité par adrien (validation interactive, ≤ 10 éléments). Les questions ne nomment personne et peuvent précéder T068. Fait le 2026-12-21 : 8 questions validées par adrien telles quelles, passées `active` ; thème laissé `draft`.
- [X] T070 [P] [US3] Rubrique « Exemplarité » dans `.claude/skills/french-political-source-research/` (sources à explorer, actes admis et refusés selon FR-011 et FR-016, jamais de rumeur, d'opinion ou d'enquête de presse seule, homonymie, journal obligatoire même vide, aucune condamnation amnistiée ou réhabilitée).
- [ ] T071 [US3] Après T068 : campagne d'Exemplarité pour **chacun** des déclarés (un journal `scope.themes: [exemplarite]` par candidat, `NOT_FOUND` si rien), sources `fait_judiciaire` enregistrées, éléments `draft` dans `data/corpus/exemplarite/<candidat>.yaml`, relecture par `pnpm data:review` (adrien), thème passé `active` ; `pnpm data:validate` vert ; PR de données. Dépend de T056, T058, T068, T069, T070.

**Checkpoint**: US3 complète sur fixtures ; publiable avec des données réelles seulement après T068 et T071.

---

## Phase 6: User Story 4 - Voir sa proximité en radar (Priority: P2)

**Goal**: radar SVG maison par thème pour un candidat, superposition de 2 à 4 candidats, équivalent textuel et tableau, repli en barres sous 3 axes ; aucun changement de score ni de lien.

**Independent Test**: quickstart, incrément 2 : tests `RadarChart` et view-model, stories sans violation a11y, `pnpm e2e -g radar` (1 candidat, 4 superposés, 5e refusé, 320 px, résumé lu), rejeu des liens d'avant 011 identique.

**Indépendance** : aucune tâche de cette phase ne dépend des phases 2 à 5 ; elle peut démarrer dès T003.

### Tests for User Story 4

- [X] T072 [P] [US4] Test `src/ui/RadarChart/RadarChart.test.tsx` : les valeurs tracées (rayon inverse des points) égalent les valeurs reçues et celles du tableau équivalent (SC-006) ; axe `null` sans point, segments adjacents en pointillé, libellé « données insuffisantes » ; 4 séries avec motifs et formes distincts ; axe prioritaire en gras avec repère ; `role="img"`, `aria-labelledby`, `aria-describedby` ; numéros d'axe et légende numérotée au-delà de 8 axes en étroit.
- [X] T073 [P] [US4] Tests `src/lib/results/view-model.test.ts` : `radarView` — axes en mode complet (thèmes politiques en ordre canonique) et court (priorités puis « Autres thèmes »), valeurs = `ThemeScore.percent` ou `null`, repli (`fallback: true`) quand moins de 3 axes ont une valeur non nulle pour au moins une série, résumé textuel (thème le plus proche, le plus éloigné, axes sans données) ; le thème Exemplarité n'est jamais un axe.
- [X] T074 [P] [US4] Tests `src/ui/ComparisonTable/ComparisonTable.test.tsx` et `src/ui/tokens.test.ts` : 4e série (losange, `--color-series-4` en clair et sombre, contraste suffisant, aucune couleur de parti).

### Implementation for User Story 4

- [X] T075 [P] [US4] Token `--color-series-4` (clair et sombre) dans `src/ui/tokens.css` ; `slot: 1 | 2 | 3 | 4 | 5` et losange dans `SeriesMark` (`src/ui/ComparisonTable/ComparisonTable.tsx`) ; story à 4 colonnes. Dépend de T074.
- [X] T076 [US4] `MAX_COMPARED` = 4 dans `src/lib/results/types.ts` ; le refus d'un 5e candidat garde l'annonce `compare.limit`. Dépend de T075.
- [X] T077 [US4] Composant `src/ui/RadarChart/` (`RadarChart.tsx`, `index.ts`) selon `contracts/ui-components.md` : `viewBox` fixe, cercles 25/50/75/100 %, aucun calcul de proximité, tokens seulement ; export depuis `src/ui/index.ts`. Dépend de T072, T075.
- [X] T078 [US4] Stories `src/ui/RadarChart/RadarChart.stories.tsx` : 1 série 18 axes, 4 séries, axes nuls, mode court (5 axes dont « Autres thèmes »), 320 px, sombre ; addon a11y sans violation critique. Dépend de T077.
- [X] T079 [US4] `radarView` dans `src/lib/results/view-model.ts` et chaînes du résumé et de la légende dans `src/i18n/messages/fr.json`. Dépend de T073.
- [X] T080 [US4] Intégration dans `src/app/resultats/ResultsApp.tsx` : fiche d'un candidat → radar puis `ThemeScoreList` (tableau équivalent, id relié) ; comparaison → radar superposé (2 à 4) puis `ComparisonTable` ; repli en barres seules sous 3 axes. Dépend de T076, T077, T079.
- [X] T081 [US4] Méthodologie `src/app/methodologie/page.tsx` : « Lire un radar » (échelle, axes prioritaires, données insuffisantes, repli, Exemplarité hors radar) (FR-022). Dépend de T079.
- [X] T082 [US4] e2e `e2e/radar.spec.ts` : radar d'un candidat, 4 superposés, 5e refusé avec annonce, 320 px sans défilement horizontal, résumé présent dans l'arbre d'accessibilité, thème sombre ; lien de partage d'avant 011 → même résultat. Dépend de T080, T081.
- [ ] T083 [US4] SC-005 : test utilisateur sur 5 personnes (propriétaire), protocole et résultats consignés dans `data/relectures/<date>-test-radar.md` ; attendu 4 réussites sur 5. Dépend de T080.

**Checkpoint**: incrément 2 complet, publiable avec n'importe quelle version.

---

## Phase 7: Polish & publications

**Purpose**: vérification transverse, publication des incréments, rapport d'écarts.

- [ ] T084 [P] Relire `src/app/methodologie/page.tsx` contre FR-022 point par point (périmètre et date de revue, programmes, niveaux de preuve, Exemplarité, radars) et compléter ce qui manque.
- [ ] T085 `pnpm verify` (lint, typecheck, `data:validate`, Vitest `</dev/null`, build, e2e, `storybook:build`) vert ; vérification au navigateur (preview) de la fiche, de la comparaison à 4 et, sur jeu fictif, de la rubrique Exemplarité, à 320 px et en sombre.
- [ ] T086 Publication de l'incrément 1 + radar : `pnpm data:publish --next` (règles 4, `PERIM-FRESH` et `PROG-PRIORITY` passés, thème `exemplarite` encore `draft`) → version suivante, avec sa fixture de rejeu et ajout à `replay.test.ts` ; `PUB-BUDGET` vérifié ; PR. Dépend de T028, T039, T082.
- [ ] T087 Publication de l'Exemplarité (après T068 et T071) : `pnpm data:publish --next` en règles 5 (`EXEM-FRESH`, `EXEM-JOURNAL`, `EXEM-LEGAL` passés) → v7 ; fixture de rejeu v7 ; e2e `exemplarite` rejoué sur le jeu réel ; PR.
- [ ] T088 [P] Consigner en fin de ce fichier les écarts entre spec, plan et réalisation, et cocher les tâches faites.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** : attend la fusion de #42 et #43 ; bloque tout.
- **Foundational (Phase 2)** : dépend de Phase 1 ; bloque US1 et US2 ; T010 et T011 sont réutilisés par US3.
- **US1 (Phase 3)** : dépend de Phase 2.
- **US2 (Phase 4)** : dépend de US1 (bloc `programme`, revue arbitrée, `PROG`).
- **US3 (Phase 5)** : cœur (T040–T049) dépend seulement de Phase 1 ; données et publication (T050–T058) dépendent de T011 ; interface (T059–T067) du cœur ; données réelles (T071) de la porte T068.
- **US4 (Phase 6)** : dépend seulement de Phase 1.
- **Polish (Phase 7)** : T086 après US1, US2, US4 ; T087 après US3 complète.

### User Story Dependencies

- **US1 (P1)** : aucune autre story.
- **US2 (P1)** : US1.
- **US3 (P1)** : aucune story ; porte externe R16 pour ses données.
- **US4 (P2)** : aucune story.

### Within Each User Story

- Tests et fixtures de violation écrits d'abord, en échec, puis implémentation.
- Schémas → règles → publication → view-model → composants → pages → e2e.
- Données en dernier, en PR séparées, relues par adrien.

### Fichiers partagés (pas de parallélisme entre stories sur ces fichiers)

`src/app/resultats/ResultsApp.tsx` (T024, T037, T065, T080), `src/app/methodologie/page.tsx` (T025, T066, T081, T084), `src/lib/results/view-model.ts` (T022, T063, T079), `src/i18n/messages/fr.json`, `scripts/data/lib/publish/checks.ts` et `build.ts`, `src/core/dataset/types.ts` et `schema.ts`, `scripts/data/lib/rules/index.ts`.

## Parallel Example: User Story 1

```text
T012 fixtures + test PERIM
T013 fixtures + test PROG
T014 test data:perimetre
T015 tests de publication (PERIM-FRESH, FR-001, programme)
T016 test evidenceMix
```

## Parallel Example: User Story 3 (cœur)

```text
T040 bank, T041 selection, T042 codec, T043 score, T044 exemplarity
puis T050–T053 (fixtures EXEM-*) et T059–T060 (tests d'interface)
```

## Parallel Example: User Story 4

```text
T072 test RadarChart, T073 test radarView, T074 test ComparisonTable/tokens
```

## Parallel Example: entre stories

Après la phase 2, trois fils indépendants : US1→US2 (scripts, fiche), US3 cœur (`src/core`), US4 (`src/ui/RadarChart`). Ils ne se rejoignent que sur les fichiers partagés listés ci-dessus.

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 et 2.
2. Phase 3 (US1) : revue de périmètre arbitrée, statut de programme, fiche.
3. **Stop et validation** : `data:publish --dry-run` passe `PERIM-FRESH` ; fiches vérifiées au navigateur.

### Incremental Delivery

1. Incrément 1 : US1 + US2 → publication possible.
2. Incrément 2 : US4 (radar), livré seul : aucune publication de données nécessaire.
3. Incrément 3 : US3 → code et fixtures fusionnables tôt (thème `draft`, règles 4 maintenues) ; v7 seulement après la porte R16 et la campagne T071.

### Parallel Team Strategy

- Fil A : US1 puis US2 (scripts de données, fiche candidat).
- Fil B : US4 (design system, résultats).
- Fil C : US3 cœur et règles, en attendant la relecture juridique.

---

## Notes

- [P] = fichiers différents, aucune dépendance sur une tâche inachevée.
- Chaque nouvelle règle = un fichier, un test, une fixture de violation (constitution V).
- Commit après chaque tâche ou groupe logique ; PR de code et PR de données séparées.
- Tâches du propriétaire non déléguables : T068 (relecture juridique externe), T083 (test utilisateur) ; les arbitrages (T028, T069) suivent la règle de validation automatisée (≤ 10 éléments interactifs).

---

## Écarts US3 (cœur, données et publication, 2026-12-21)

**Tâches partielles, laissées non cochées**

- T008, T009 : faits pour `revues-perimetre.yaml` seulement ; matrices de programme et champ `programme` restent à faire (US1, US2).
- T058 : `data:review` relit les éléments ; `perimetre.ts report` reste à faire avec T018.
- T069 : thème et 8 questions rédigés en `draft` ; la relecture de neutralité par adrien reste à faire.
- T068, T071, T087 : non commencés.

**Écarts et précisions par rapport aux contrats**

- T002 : v5 et v6 produites avec `--allow-older` ; leurs 20 cas sont identiques à ceux que produit le code des commits de publication (`3b4617f`, `4781c93`).
- T004 : déjà satisfait, les audits étaient épinglés sur la v4 et la v5, et celui des règles 4 sur la v7.
- Corpus : le thème et les questions d'Exemplarité quittent `corpus.themes` et `corpus.questions` dès le chargement (`corpus.exemplarity`). Un thème `draft` n'existe que pour `kind: exemplarite`. Aucune règle politique n'a été assouplie ; FR-009, FR-010 et FR-011 couvrent aussi ces questions.
- `BankVersion.exemplarity` contient aussi `checkedAt` et `sources`, nécessaires au rapport et à l'interface.
- Bloc publié : `elements` et `checkedAt` doivent exister pour **chaque** candidat (le contrat disait « clés ⊆ candidats ») ; un oubli ne peut pas passer pour « aucun fait relevé ». Avant les règles 5, `exemplarityReport` ne liste aucun candidat.
- `Scoreboard.answeredCount` ne compte que les réponses politiques.
- `EXEM-ACT` exige que toute source citée figure dans `sources` avec sa nature. Le domaine enregistrable est calculé sans dépendance : un suffixe public inconnu fait confondre deux domaines, donc refuser.
- `EXEM-QUESTION` contrôle aussi l'équilibre des brouillons tant qu'aucune question n'est active.
- `RECH-JOURNAL` (8) : un journal d'Exemplarité porte sur ce seul thème et un seul candidat ; `EXEM-JOURNAL` n'en accepte pas d'autre.
- `EXEM-FRESH` et `EXEM-JOURNAL` refusent s'il n'existe aucune revue arbitrée. `EXEM-LEGAL` s'applique à toute publication du bloc, pas seulement à la première ; un fichier vide ne compte pas.
- `reviewedHash` d'un élément couvre tous les faits affirmés, sauf `verifiedAt` et `history` : revérifier sans changement ne redemande pas de relecture.
- `data:source` accepte `--kind fait_judiciaire` ; ces sources ne sont jamais envoyées à `data:extract`.
- Fixture complète `data/fixtures/exemplarite/`, au lieu d'étendre `minimal/`, dont les candidats portent des noms vraisemblables.

**Interface (T059 à T067)**

- **Écran facultatif** : c'est l'écran de fin existant, qui gagne un encart « Questions d'Exemplarité (facultatif) » avec « Répondre », au-dessus de « Voir mes résultats ». La dernière question du bloc mène droit aux résultats, et le bloc peut être quitté à chaque question : repasser par l'écran de fin aurait envoyé un second événement `questionnaire-termine`.
- **Brouillon** : clé facultative `exemplarity` (taille du bloc), absente avant les règles 5. Elle permet à l'accueil de compter les seules questions politiques sans charger la banque.
- **Ancien lien** : la rubrique montre toujours les faits de la version **courante**, avec une phrase qui le dit, et rapproche les réponses par identifiant de question. Rejouer les faits figés afficherait une procédure close depuis (contraire à FR-012). Le score, lui, reste celui de la version du lien. Les questions du bloc ne s'y ouvrent pas : « Refaire le questionnaire » les propose.
- **Reste à trancher avec la relecture juridique (T068)** : `public/data/versions/<n>/main.json` est immuable et public. Un fait retiré de l'affichage reste lisible dans l'ancien fichier et dans l'historique git.
- **Rubrique** : un candidat sans fait n'est pas replié et porte la seule phrase datée ; aucun compte n'est affiché. La présomption d'innocence est répétée sous chaque exigence qui cite une procédure.
- **View-model** : dates déjà écrites (JJ/MM/AAAA) ; les listes fermées (stade, domaine, nature) sont traduites par le composant, comme ailleurs.
- **Méthodologie** : section `ExemplarityRules`, rendue seulement si la version courante porte le bloc. La page étant statique, elle est vérifiée par un test de composant et, en e2e, par son absence sur la version publiée. La page `/methodologie/candidats/<id>` n'a pas de rubrique (hors T065).
- Les chaînes de l'interface sont dans les messages communs, donc présentes dans le code source des pages dès maintenant, sans être affichées.

## Écarts US4 (radar, 2026-12-21)

- **Résumé et tableau** : `RadarChart` écrit lui-même son résumé (`figcaption`, nom accessible du dessin) et, avec `withTable`, un tableau repliable. `summaryId` et `tableId` du contrat ne sont pas exposés : décrire l'image par un tableau entier la rendrait très longue au lecteur d'écran.
- **Étroit** : numéros d'axe et légende numérotée sous 640 px quel que soit le nombre d'axes, au lieu de « sous 480 px et au-delà de 8 axes ».
- **Liaison d'un thème sans données** : trait fin pointillé, mais **omis** quand il enjamberait la moitié du tour ou plus : il passerait par le centre et se lirait 0 %.
- **FR-017a** : radar des trois premiers sur la page de classement, avec tableau repliable.
- **Quatrième série** : pervenche (`#6a78d8` / `#6f8fe0`), choisie avec un validateur de palette (écart en vision normale ≥ 15 et en daltonisme ≥ 8 en clair ; en sombre, le couple existant sarcelle–prune reste à 6,1, compensé par formes et motifs).
- **Corrigé au passage** : à 320 px, la comparaison passait d'un titre de niveau 1 à un niveau 3 ; elle a maintenant un titre de niveau 2.
- T083 (test auprès de 5 personnes) reste à faire par le propriétaire.
