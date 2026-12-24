# Tasks: Votre place parmi les candidats

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: demandés par la constitution (III et V) et par le plan : propriétés pour le cœur, stories vérifiées par axe, un parcours Playwright par histoire. Dans chaque phase, un test écrit avant le code doit d'abord échouer.

**Organisation**: une phase par histoire, P1 d'abord (US1, US2, US4), puis P2 (US3). Dans US1 et US2, le radar et les tableaux viennent avant la scène : l'équivalent accessible existe dès la première étape visible (plan, « Ordre de réalisation »).

**Format**: `- [ ] ID [P?] [Story?] description et fichiers`. `[P]` : fichiers distincts, aucune dépendance envers une tâche non terminée de la même phase.

## Règles valables pour toutes les tâches

- `docs/maquettes/` ne part dans aucun commit : ces fichiers contiennent les réponses d'un répondant réel et le dépôt est public. La modification de `.gitignore` déjà présente dans la copie de travail part avec le premier commit.
- Couleurs par tokens, textes par `src/i18n/messages/fr.json` (`ui.place.*`), sans chaîne ni couleur en dur : ESLint le vérifie.
- Vitest se lance sans entrée standard (`</dev/null`). Storybook tourne sur le port 6007.
- `Score.ratio` est **signé**, dans [−1, +1], alors que `Score.percent` va de 0 à 100. Un accord en proportion vaut donc `(ratio + 1) / 2`.

## Précisions apportées ici

Quatre points précisés à l'écriture des tâches, reportés dans les contrats et la recherche après `/speckit-analyze` (2026-12-23) :

1. **Losange** : le repère de l'emplacement 4 (`SeriesMark`) est déjà un losange, comme le répondant (FR-016). Les radars et la comparaison ne peuvent changer que de couleur (FR-001), donc ce repère reste. Dans la scène et la fiche, tout candidat est un point **rond** ; le seul losange est le répondant, légendé « Vous ». Quand la scène est affichée, la liste des candidats montre elle aussi des pastilles rondes.
2. **Fiche depuis la vue du dessus** : le rendu de `RadarChart` est figé (R11), donc ses points ne deviennent pas des boutons. La section pose par-dessus la même rangée de boutons que sur la scène, placée d'après les `[data-point]` du radar visible ; le pointeur, lui, vise le point le plus proche (T044).
3. **Données calculées hors de `src/ui`** : `CandidatePlace` reçoit aussi `cross`, `refusalOf` et `sheetOf`, fournis par `ResultsApp`. Les types viennent de `src/lib/results/types.ts` par `import type`, comme dans `ExemplarityPanel` : aucune copie dans `src/ui`.
4. **Simulation des daltonismes** : modèle de Machado et al. (2009), sévérité 1, appliqué en RVB linéaire puis borné à [0, 1]. Les huit écarts du tableau de R7 ont été recalculés le 2026-12-23 avec l'ocre du répondant.

---

## Phase 1: Setup

**Purpose**: figer les références d'avant modification, puis installer le moteur.

**⚠️ T001 et T002 se font sur le code actuel, avant toute autre tâche.**

- [X] T001 Figer le radar actuel (R11, SC-002) : test `src/ui/RadarChart/RadarChart.snapshot.test.tsx` qui rend `<RadarChart withTable>` avec `radarView(syntheticReady(mode, (i) => (i % 5) - 2), ids)` (`src/lib/results/fixtures.ts`), pour les trois premiers classés, en `full` et en `short`. Remplacer les identifiants de `useId` par des valeurs fixes, puis comparer par `toMatchFileSnapshot` à `src/ui/RadarChart/__snapshots__/radar-default.full.html` et `radar-default.short.html`.
- [X] T002 Mesurer l'affichage du classement avant modification (SC-006) : script `scripts/results/measure-ranking.ts` (Playwright, build servi par `pnpm start:static`, un lien v8 en mode complet tiré de `src/lib/results/replay-v8.fixture.json`), qui donne la médiane de 5 durées entre la navigation et l'apparition de la première ligne du classement, et le poids JavaScript transféré. Consigner valeurs, machine et commit dans `specs/015-place-parmi-candidats/mesures.md`.
- [X] T003 Ajouter `three` 0.187.0 et, en développement, `@types/three` 0.187.0, en versions exactes, dans `package.json` et `pnpm-lock.yaml`. Dans `eslint.config.mjs`, interdire l'import de `three` et `three/*` dans tout `src` sauf `src/ui/PlaceScene/engine/**`. Attention : en configuration plate, un second bloc `no-restricted-imports` remplace le premier ; compléter les blocs existants de `src/core` et de `src`, et garder l'interdiction de `scripts/` dans celui du moteur. Vérifier les deux cas dans `src/lib/core-boundary.test.ts`.

---

## Phase 2: Foundational

**Purpose**: palette, radar réutilisable et état de la sélection, dont toutes les histoires dépendent.

**⚠️ Aucune histoire ne commence avant la fin de cette phase.**

- [X] T004 Contrôle des couleurs (FR-011, R7) : dans `src/lib/design-tokens.ts`, ajouter l'écart entre deux couleurs (distance OKLab × 100) et la simulation de la protanopie, de la deutéranopie et de la tritanopie (précision 4). Dans `src/ui/tokens.test.ts`, vérifier les 21 paires de `--color-accent`, `--color-fg`, `--color-you` et `--color-series-1` à `4`, dans les deux thèmes : au moins 15 en vision normale, 8 en protanopie et deutéranopie, 6 en tritanopie. Ajouter `--color-you` aux contrastes ≥ 3 sur `bg` et `surface` et aux couleurs sémantiques obligatoires. Ces tests échouent avec la palette actuelle.
- [X] T005 Nouvelle palette (R7) dans `src/ui/tokens.css`, en clair et en sombre : `--color-you` et les nouvelles valeurs de `--color-series-1` à `4`, avec leurs commentaires (« doublées d'une forme ou d'un motif, et du nom »). Le répondant est ocre doré, jamais orange (005 R9, principe IV). Mettre à jour les noms de teintes et le rôle de `--color-you` dans `src/ui/Tokens.mdx`. T004 passe ; T001 reste identique, car seules les classes y figurent. Dépend de T004.
- [X] T006 [P] Emplacements explicites dans `radarView(data, ids, slots?)`, `src/lib/results/view-model.ts` : sans `slots`, résultat inchangé ; avec `slots`, chaque série garde le sien et les séries sont triées par emplacement. Tests dans `src/lib/results/view-model.test.ts`.
- [X] T007 [P] Extraire `RadarTable({ axes, series })` de `src/ui/RadarChart/RadarChart.tsx` vers `src/ui/RadarChart/RadarTable.tsx`, exporté par `src/ui/RadarChart/index.ts` et utilisé par `RadarChart`. T001 reste identique. Story `RadarTable` dans `src/ui/RadarChart/RadarChart.stories.tsx`.
- [X] T008 [P] Réducteur pur `src/lib/results/place-selection.ts` et `place-selection.test.ts` (data-model § 5, contrat `results-view.md`) : `initialPlaceSelection`, `placeSelectionReducer`, `refusalOf`, les deux dernières recevant les sujets bloqués en troisième argument. Tester chaque ligne du tableau des actions, l'identité de l'objet après un refus, un ou deux classés seulement, et par propriétés : 1 à 4 candidats, emplacements uniques et conservés, 0 à 3 sujets. Les types `PlaceSelection`, `PlaceAction`, `PlaceRefusal` et `PlaceView`, sans ses champs de position (ajoutés en T024, car ils viennent du module de T022), vont dans `src/lib/results/types.ts`.

**Checkpoint**: `pnpm lint && pnpm typecheck` et les tests unitaires passent. Seules les couleurs du site ont changé.

---

## Phase 3: User Story 1 - Voir avec qui je suis d'accord, et sur quoi (Priority: P1) 🎯 MVP

**Goal**: en mode complet, la section remplace le radar des trois premiers ; elle montre l'accord en colonne ou vu du dessus, avec un choix de un à quatre candidats.

**Independent Test**: ouvrir un résultat complet, comparer les points des deux vues aux scores des fiches, cocher et décocher des candidats dans les deux vues. Un résultat court garde son radar.

### Section sans scène

- [X] T009 [US1] `placeView(data)` dans `src/lib/results/place.ts` et `place.test.ts` (data-model § 6) : axes dans l'ordre du radar, candidats avec rang, score, mention « retiré » et accords par axe, `bestByAxis` parmi les classés, ex æquo compris, jugé sur le pourcentage affiché. L'accord vient de `ThemeScore.percent`, sans recalcul. `null` en mode court, sans classé, ou si aucun classé n'a trois axes calculables. **SC-001** : sur 1 000 résultats générés (fast-check, graine fixe), accord = valeur de `radarView` = valeur de `candidateSheet`.
- [X] T010 [P] [US1] Textes de la section dans `src/i18n/messages/fr.json`, sous `ui.place` : titre « Votre place parmi les candidats », phrase de lecture de l'accord (FR-017), « Colonne », « Vue du dessus », « 3 sur 4 au plus », raisons des refus `limit` et `last`, légende de chaque vue (tableau du contrat `ui-components.md`), radar impossible faute de sujets calculables, boutons de rotation et « Recentrer ». `results.radar.*` reste pour le mode court.
- [X] T011 [US1] Composant `src/ui/CandidatePlace/` (`CandidatePlace.tsx`, `index.ts`, export dans `src/ui/index.ts`) en vue du dessus : phrase de lecture en `aria-live="polite"`, choix de vue, liste des candidats (`aria-pressed`, `SeriesMark` pour les affichés, `aria-disabled` et raison reliée par `aria-describedby`, rangée défilante sous 640 px), `RadarChart withTable`, légende de la vue du dessus, sans liseré ni point plus gros. Si `radar` est `null`, `RadarTable` déplié et sa phrase. Stories : 1, 2, 3 et 4 affichés, limite atteinte, radar impossible, candidat retiré, noms longs, 320 px. Test `CandidatePlace.test.tsx` : l'instantané de T001 est retrouvé avec la sélection par défaut. Dépend de T005 à T010.
- [X] T012 [US1] Brancher la section dans la vue « classement » de `src/app/resultats/ResultsApp.tsx` : en mode complet si `placeView` n'est pas `null`, à la place du radar ; en mode court, radar, titre et texte inchangés. `refusalOf` est fourni par `ResultsApp`, qui y lie l'état et les sujets bloqués (aucun avant l'US2) ; `cross` arrive en T027 et `sheetOf` en T042. La sélection vit dans l'état de `ResultsApp` : gardée à l'ouverture d'une fiche ou d'une comparaison, remise à zéro dans `onHashChange`. Ni adresse, ni stockage, ni `history.state` (R12). Calculs mémorisés.
- [X] T013 [US1] Tests de bout en bout sans scène : adapter `e2e/radar.spec.ts`, dont `open` attend aujourd'hui un radar visible aussi en mode complet. Créer `e2e/place.spec.ts` (étiquette `@parcours`) : vue du dessus, quatrième candidat, cinquième refusé avec sa raison, dernier non retirable, couleurs conservées, sélection retrouvée après une fiche et une comparaison ; mode court sans section. Vérifier les autres parcours en mode complet, dont `e2e/results.spec.ts`.
- [X] T014 [P] [US1] Amender `specs/011-programmes-exemplarite-radar/spec.md`, FR-017a et la décision « Radar dès le classement » : mode court seulement, avec renvoi à 015 FR-001. Même pull request que T012.

### Colonne en trois dimensions

- [X] T015 [US1] Disposition pure de la colonne, `src/ui/PlaceScene/layout.ts` et `layout.test.ts`, sans `three` : un étage par classé, le premier en haut ; un rayon par axe, dans l'ordre et l'angle de `src/ui/RadarChart/geometry.ts` ; point à `accord / 100` du rayon ; aucun point sans accord ; tronçons de `segmentsOf`, donc pointillé fin par-dessus un axe manquant ; tracé des seuls affichés, les autres atténués ; point plus gros pour `bestByAxis`. **SC-001** : les coordonnées inverses redonnent l'accord, sur les 1 000 résultats de T009. Types `SceneModel`, `PointRef`, `Vec3` dans `src/ui/PlaceScene/types.ts`.
- [X] T016 [US1] Moteur `src/ui/PlaceScene/engine/index.ts` (contrat `SceneModule`) : `createScene` en WebGL 2, points ronds (candidats non affichés en `--color-fg-muted`, atténués), tracés, plans des étages, liseré `--color-you` au bord, rayons des sujets clés en `--color-accent` et des autres en `--color-fg`, particules discrètes, transitions, `rotate`, `recenter`, `setModel`, `setColors`, `setActive`, `onFrame`, `onLost`. `dispose` libère géométries, matériaux, textures et contexte. Aucune couleur écrite dans le moteur, ni halo, ni trait vers un candidat. Dépend de T003 et T015.
- [X] T017 [US1] Hôte `src/ui/PlaceScene/PlaceScene.tsx` et `useScene.ts` : `IntersectionObserver` avec 400 px de marge, un seul `import()`, états `idle`, `loading`, `ready`, `unavailable` (R2, R3) ; chargement au montage sans `IntersectionObserver` ; `unavailable` sur WebGL 2 refusé, module non chargé ou erreur à la création, sans message ni trace en console. Couleurs lues dans les tokens et relues au changement de thème. `<canvas aria-hidden>`, étoiles et noms en HTML superposé. Hauteurs `--place-scene-height` et `--place-row-height` dans `:root` de `src/ui/tokens.css`. Tests avec un `loadScene` factice, dont le démontage pendant le chargement.
- [X] T018 [US1] Intégrer la colonne dans `src/ui/CandidatePlace/CandidatePlace.tsx` : vue par défaut dès que la scène est prête, radar avant ; bouton « Colonne » absent si `unavailable` ; `RadarTable` repliable sous la scène ; quatre boutons de rotation et « Recentrer », de 44 px ; légende de la colonne, avec liseré et motif de trait ; pastilles rondes dans la liste des candidats. Stories de la colonne avec la vraie scène, clair et sombre, et de chaque `sceneStatus` avec un `loadScene` factice.
- [X] T019 [US1] Compléter `e2e/place.spec.ts` : colonne par défaut après défilement, même sélection dans les deux vues, valeurs du tableau égales à celles du cœur (`expectedBoard`), aucun fichier de scène demandé sans défilement ni en mode court, rotation par les boutons, décalage de mise en page au passage du radar à la colonne inférieur à 0,1.

**Checkpoint**: l'US1 est complète et utilisable seule. La fiche n'existe pas encore ; les points ne réagissent pas au clic.

---

## Phase 4: User Story 2 - Me situer entre les candidats sur les sujets qui comptent (Priority: P1)

**Goal**: choisir un à trois sujets et voir où se place chaque candidat, et soi-même, entre deux pôles.

**Independent Test**: choisir un, deux puis trois sujets, comparer aux positions calculées depuis les réponses et les positions publiées, puis tout retirer.

### Cœur et données

- [X] T020 [US2] Étendre la banque, `src/core/bank/bank.ts` : `polarity` sur `BankQuestion`, `axis` sur `BankTheme`, lus dans le jeu publié. Tests dans `src/core/bank/bank.test.ts`. Les rejeux v1 à v8 (`src/lib/results/replay.test.ts`) et le codec restent inchangés.
- [X] T021 [US2] Tests du module de position, `src/core/position/position.test.ts` et `properties.test.ts` : tous les invariants du data-model § 2, seuils de `sideOf` (1/5 et 3/5 inclus), ex æquo et `RangeError` de `closestTo`, `gapCauseOf` : `null` à 20 points exactement, cause au-delà, les trois causes couvertes, jamais `secondary-questions` sans question de thème secondaire, ni `unknown-positions` si la position du candidat est connue partout où le répondant a répondu ; `RangeError` si les sujets diffèrent ; budget de 5 ms pour 22 candidats (médiane de 51 passages, après 50 passages de chauffe non comptés). La banque fictive n'a que la polarité `+` : générer aussi des polarités `−`.
- [X] T022 [US2] Module `src/core/position/` (`position.ts`, `examples.ts` avec `EXAMPLE_POSITION`, `index.ts`), selon `contracts/core-api.md` et R4 : rationnels exacts, `themeIndices[0]` seulement, `MIN_THEME_QUESTIONS` existant, distance au carré. `gapCauseOf` ramène l'accord signé à une proportion, puis compare d'abord les questions communes, ensuite les deux positions affichées. Réexporter dans `src/core/index.ts`, compléter `src/core/contract.test.ts` et `src/core/README.md`. T021 passe. Dépend de T020 et T021.
- [X] T023 [US2] Termes de pôle : `src/lib/results/pole-terms.fr.json`, repris mot pour mot de l'annexe A de la spec, avec les identifiants de `public/data/versions/8/main.json` ; `pole-terms.ts` (`poleTermsOf`, repli sur `axis`) ; `pole-terms.test.ts` : deux termes non vides et différents, 45 caractères au plus, chaque sujet de chaque version publiée couvert. Dépend de T020.
- [X] T024 [US2] Compléter `src/lib/results/place.ts` et `place.test.ts` : positions et `gapCauses` par sujet, `subjects` avec `blocked`, dans `placeView`, qui a encore le `Score` exact ; `crossView(view, subjects)` avec `subjects`, `respondent`, `placed`, `unknown`, `closest` (data-model § 7, R5). Ajouter les types `PlacePosition`, `PlaceSubject` et `CrossView` à `src/lib/results/types.ts`. Non classés exclus à un sujet, inclus à deux et trois ; aucun placé possible. Dépend de T022 et T023.

### Vues croisées sans scène

- [X] T025 [P] [US2] Textes des vues croisées dans `src/i18n/messages/fr.json`, sous `ui.place` : phrase de lecture des positions, sujet non croisable, quatrième sujet, « N candidats placés sur M », positions inconnues, vue sans candidat (texte de R6), plus proche et ex æquo, « non classé », « entre les deux », « plutôt », « nettement », légende des vues croisées. Le mot « neutre » n'y figure pas.
- [X] T026 [US2] Composant `src/ui/PositionTable/` (contrat `ui-components.md`), stories et test : ligne du répondant, puis classés par rang, puis non classés ; côté en toutes lettres et accord par sujet, ou « position inconnue » ; plus proche dit par du texte ; blocs par candidat sous 640 px. Aucune valeur chiffrée de position. Dépend de T025.
- [X] T027 [US2] Choix des sujets dans `src/ui/CandidatePlace/CandidatePlace.tsx` : boutons `aria-pressed`, sujets clés d'abord avec étoile, `aria-disabled` et raison reliée, `PositionTable` tant que la scène n'est pas prête (déplié si `unavailable`), positions inconnues, nombre de placés. Prop `cross` fournie par `src/app/resultats/ResultsApp.tsx`. Stories : 1, 2 et 3 sujets, sujet bloqué, aucun placé, tous inconnus. Dépend de T024 et T026.

### Vues croisées en scène

- [X] T028 [US2] Disposition des vues à un, deux et trois sujets dans `src/ui/PlaceScene/layout.ts` et `layout.test.ts` : une ligne par classé, sans point si sa position est inconnue, puis plan, puis espace ; à un sujet, au moins `--place-row-height` par ligne, quitte à agrandir le cadre ; coordonnée `p` à `p` de la demi-arête ; pôles hors de la zone des points à un et deux sujets ; plus proches en gros ; non classés atténués ; répondant toujours présent ; repère du milieu discret et sans nom. Tout candidat affiché a son nom ; les noms superposés sont décalés. Entrées : `PlaceView`, sélection et `CrossView`. Dépend de T015 et T024.
- [X] T029 [US2] Vues croisées dans `src/ui/PlaceScene/engine/index.ts` : losange plat `--color-you` pour le répondant, sans halo ni trait, transitions depuis la colonne, rotation à trois sujets seulement. Dépend de T016 et T028.
- [X] T030 [US2] Intégration dans `src/ui/CandidatePlace/CandidatePlace.tsx` : à un sujet et scène affichée, les noms des lignes, de vrais boutons, remplacent la liste des candidats, avec les mêmes règles de choix (FR-009), y compris pour un classé à position inconnue ; légende avec « Vous » et le plus proche ; `PositionTable` repliable sous la scène. Retirer tous les sujets ramène la colonne et les mêmes candidats. Stories avec la vraie scène, dont un candidat affiché à position inconnue et 17 lignes à 320 px. Dépend de T027 et T029.
- [X] T031 [US2] Parcours US2 dans `e2e/place.spec.ts` (`@parcours`) : 1, 2, puis 3 sujets, quatrième refusé, retrait complet, sujet sans réponse bloqué avec sa raison, candidat à position inconnue (en passant des questions) décoché depuis sa ligne à un sujet, sujets retrouvés après une fiche. Côtés et plus proche du tableau égaux à ceux du cœur. Un lien v2 montre le non classé `c22` à deux sujets, pas à un.

**Checkpoint**: US1 et US2 fonctionnent, avec et sans scène.

---

## Phase 5: User Story 4 - Avoir la même information sans la scène (Priority: P1)

**Goal**: la section reste complète au clavier, au lecteur d'écran, au toucher, à 320 px, sans WebGL et avec les animations réduites.

**Independent Test**: parcourir la section au clavier, puis avec animations réduites, puis WebGL refusé, à 320 px et dans les deux thèmes.

- [X] T032 [US4] Rendu économe dans `src/ui/PlaceScene/engine/index.ts` (R10) : boucle arrêtée hors écran ou sans animation, densité plafonnée à 2, puis réduite à 1 et particules retirées si la moyenne dépasse 33 ms sur 60 images. Avec `reducedMotion` : ni particules mobiles, ni rotation automatique, ni transition, une image par action. La décision de qualité est une fonction pure, `src/ui/PlaceScene/quality.ts`, testée dans `quality.test.ts`.
- [X] T033 [US4] Gestes et perte de contexte dans `src/ui/PlaceScene/PlaceScene.tsx` et `engine/index.ts` : `touch-action: pan-y`, glissement horizontal pour tourner, vertical laissé à la page ; `prefers-reduced-motion` suivi en direct ; `webglcontextlost` passe à `unavailable`, sans reprise. Test avec un moteur factice. Dépend de T032.
- [X] T034 [US4] Stories d'accessibilité dans `src/ui/CandidatePlace/CandidatePlace.stories.tsx` : chaque vue à 320 px et sans scène. Corriger toute violation axe dans les projets `storybook` et `storybook-sombre`. Contrastes élevés (`forced-colors`) : sélection et étoiles restent lisibles.
- [X] T035 [US4] Parcours US4 dans `e2e/place.spec.ts` : (a) clavier seul, choix de vue, candidats, sujets et rotation, focus visible ; (b) dans un fichier à part, `e2e/place-sans-3d.spec.ts`, car Playwright n'accepte `test.use({ launchOptions })` qu'au niveau du fichier : `--disable-3d-apis`, en plus des arguments de `playwright.config.ts` ; radar et tableaux, pas de bouton « Colonne », console sans erreur ; (c) animations réduites : aucune image rendue sans action, en comptant les dessins WebGL par `addInitScript` ; (d) 320 px et bureau, deux thèmes : aucun défilement horizontal, aucune violation axe ; (e) projet `mobile` : la page défile quand le geste part de la scène ; (f) tableaux égaux aux valeurs tracées. Dépend de T033 et T034.

**Checkpoint**: les trois histoires P1 sont livrables ensemble.

---

## Phase 6: User Story 3 - Comprendre l'écart avec un candidat précis (Priority: P2)

**Goal**: activer un point ouvre une fiche avec les deux positions et l'accord sur les sujets concernés.

**Independent Test**: ouvrir la fiche depuis chaque vue, comparer ses valeurs au détail par question, puis changer de candidat dans la liste, fiche ouverte et fiche fermée.

- [X] T036 [US3] Décision du propriétaire sur l'avertissement de FR-019, prise le 2026-12-23 : une phrase selon la cause, « Des réponses opposées se compensent dans cette moyenne. » ou « L'accord compte aussi des questions liées à d'autres sujets. » Complétée le même jour, après l'analyse, par une troisième cause : « Votre position compte aussi des questions où celle de {nom} est inconnue. » Reportée dans `specs/015-place-parmi-candidats/spec.md`, `data-model.md` § 2 et § 8, `contracts/core-api.md` et `contracts/ui-components.md`.
- [X] T037 [US3] `placeSheet(view, candidateId, subjects, axisKey)` dans `src/lib/results/place.ts` et `place.test.ts` (data-model § 8) : sujets choisis, sinon sujet du point puis sujets clés sans doublon ; termes, deux positions, accord, `gapCause` repris de `PlaceView`. Type `PlaceSheetView` dans `src/lib/results/types.ts`. Cas : non classé, position inconnue avec accord connu, moyennes qui se compensent, écart dû aux seules questions secondaires, écart dû aux positions inconnues. Dépend de T022 et T024.
- [X] T038 [P] [US3] Textes de la fiche dans `src/i18n/messages/fr.json`, sous `ui.place` : rang et score, « non classé », accord, les trois phrases d'avertissement (T036), position inconnue du candidat et du répondant, fermeture, nom accessible d'un point.
- [X] T039 [US3] Composant `src/ui/PlaceSheet/`, stories et test : `role="dialog"` non modal nommé par le candidat, focus sur le titre, fermeture par bouton de 44 px et Échap, à côté du point au-dessus de 640 px, en bas du cadre en dessous ou sans point dessiné (`anchor` nul). Sur chaque axe, losange du répondant et point rond du candidat ; côté en toutes lettres pour les lecteurs d'écran ; aucune valeur chiffrée de position. Dépend de T038.
- [X] T040 [US3] Choix d'un point dans `src/ui/PlaceScene/engine/index.ts` : `onPick` et `onHover` par lancer de rayon, cible d'au moins 24 px à l'écran ; un glissement n'est pas un clic ; clic dans le vide : `onPick(null)`. Le survol épaissit un contour sans changer la taille.
- [X] T041 [US3] Points au clavier, `src/ui/CandidatePlace/PlacePoints.tsx` et test (R9) : boutons `data-place-point="<candidat>/<axe>"` et `data-value`, un seul arrêt de tabulation, 18 boutons au plus, `pointer-events: none`. Gauche et droite : sujet dans la colonne, candidat dans les vues croisées ; haut et bas : candidat dans la colonne ; Entrée : fiche. Positions fournies par `onFrame`.
- [X] T042 [US3] Brancher la fiche dans `src/ui/CandidatePlace/CandidatePlace.tsx` et `src/app/resultats/ResultsApp.tsx` (prop `sheetOf`) avec toutes les transitions du data-model § 8. Un nom coché ne l'ouvre jamais, la remplace si elle est ouverte ; un nom décoché ne la change pas ; un changement de vue ou de sujets la ferme. À la fermeture, le focus revient au point ou au bouton d'origine. Ajouter à la Méthodologie (T046) le paragraphe sur l'avertissement et ses trois causes. Dépend de T037, T039, T040 et T041.
- [X] T043 [US3] Ouvrir la fiche depuis `src/ui/PositionTable/PositionTable.tsx` : un bouton par ligne de candidat, y compris sans scène. Story et test. Dépend de T042.
- [X] T044 [US3] Fiche depuis la vue du dessus (précision 2) : dans `src/ui/CandidatePlace/CandidatePlace.tsx`, poser `PlacePoints` sur les `[data-point]` du radar visible, repositionnés au redimensionnement ; l'emplacement donne le candidat par `selection.shown`. Un clic ouvre la fiche du point le plus proche à 12 px au plus, soit une cible de 24 px, même à 320 px. L'instantané de T001 reste identique. Dépend de T042.
- [X] T045 [US3] Parcours US3 dans `e2e/place.spec.ts` (`@parcours`) et `e2e/place-sans-3d.spec.ts` : ouverture depuis la colonne, le radar, une vue croisée et le tableau sans WebGL ; cocher un nom sans fiche, puis avec ; Échap, bouton et clic ailleurs dans la scène ; tout au clavier, retour du focus compris ; valeurs égales à celles du cœur. Dépend de T043 et T044.

**Checkpoint**: les quatre histoires fonctionnent.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T046 [P] Méthodologie (FR-025) : partie « Votre place parmi les candidats » sous « Lire un radar », dans `src/app/methodologie/page.tsx` et `methodology.scoring.*` de `src/i18n/messages/fr.json` : lecture de la colonne, formule des positions, différence entre position et accord, règle du plus proche, exemple `EXAMPLE_POSITION`. Le paragraphe sur l'avertissement vient avec la fiche (T042). Livrée avec les vues croisées. Dépend de T022. Les seuils viennent des constantes du cœur. Test dans `e2e/methodology.spec.ts`.
- [X] T047 [P] Vie privée (FR-003, SC-008) dans `e2e/measure.spec.ts`, livrée avec la section (T012) puis étendue à la colonne (T019), aux sujets (T031) et à la fiche (T045) : pendant tout le parcours de la section, aucun événement de mesure en plus, aucune requête contenant un sujet, un candidat affiché ou une réponse, aucune requête hors du site, adresse et `history.state` inchangés.
- [X] T048 Mesures après modification, avant la fusion de la colonne et refaites après les vues croisées, dans `specs/015-place-parmi-candidats/mesures.md` : T002 rejoué dans les mêmes conditions (écart de 5 % au plus, SC-006), poids compressé du fichier de scène (environ 145 Ko attendus), temps avant que la scène soit manipulable en 4G simulée (moins de 3 s, SC-007).
- [X] T049 Vérification visuelle par l'agent, quickstart § 3 : colonne, vue du dessus, un, deux et trois sujets, fiche ; clair et sombre ; 320, 375 et 1 280 px ; comparaison à la maquette v4 locale. Contrôler aussi une fiche candidat, une comparaison à quatre et un lien en mode court, dont les couleurs changent. Écarts et corrections consignés dans `specs/015-place-parmi-candidats/mesures.md`.
- [X] T050 Suite complète : `pnpm verify`. Relire les FR-001 à FR-025 une par une et noter tout écart en fin de `specs/015-place-parmi-candidats/tasks.md`.
- [ ] T051 Fluidité sur un vrai téléphone de milieu de gamme, **par le propriétaire** : au moins 30 images par seconde (SC-007). Résultat dans `specs/015-place-parmi-candidats/mesures.md`, avant la fusion de la première pull request qui livre la scène.
- [ ] T052 Test avec 5 personnes, **par le propriétaire** (SC-003, SC-004) : au moins 4 sur 5 pour chaque critère. Résultat dans `data/relectures/`, sans donnée personnelle ni réponse.

---

## Dependencies & Execution Order

### Entre phases

- **Setup** : T001 et T002 avant toute modification du code ; T003 ensuite.
- **Foundational** : après T001 et T002 ; bloque toutes les histoires. Seule T016 a besoin de T003.
- **US1** : après Foundational. Ne dépend d'aucune autre histoire.
- **US2** : T020 à T023, T025 et T026 peuvent avancer pendant l'US1. T024 a besoin de T009, T027 de la section (T011, T012), T028 à T030 de la scène (T015 à T018).
- **US4** : T032 et T033 dès que la scène existe (T018) ; T034 et T035 après l'US2, car elles vérifient toutes les vues.
- **US3** : après US1 et US2 ; indépendante d'US4, hormis T045 qui reprend le cas sans WebGL de T035.
- **Polish** : T047 dès T012 ; T048 dès T019 ; T046 après T022, avec l'US2 ; T049 et T050 après US3.

```text
Setup → Foundational → US1 ──→ US2 (scène) ──→ US4 ──→ US3 ──→ Polish
                   └→ US2 (cœur, données) ─┘
```

### Fichiers à un seul auteur à la fois

`src/i18n/messages/fr.json`, `src/ui/CandidatePlace/CandidatePlace.tsx`, `src/ui/PlaceScene/engine/index.ts`, `src/lib/results/place.ts` et `e2e/place.spec.ts` sont modifiés par plusieurs tâches : elles se suivent dans l'ordre des numéros.

### Exemples de travail en parallèle

- **Foundational** : T006, T007 et T008, pendant que T004 puis T005 traitent la palette.
- **US1** : T010 et T014, pendant T009. Puis T015, pendant T011 et T012.
- **US2** : T025 et T026, pendant T020 à T022. T023 dès que T020 est faite, en même temps que T021 et T022.
- **US3** : T038 et T039, pendant T037. T040 et T041 portent sur des fichiers distincts.
- **Hors phase** : T047 pendant T013 ; T046 pendant T026 à T030.

---

## Couverture des exigences

| Exigences | Tâches |
|---|---|
| FR-001 à FR-003 (place dans la page, vie privée) | T012, T013, T014, T047 |
| FR-004 à FR-008 (colonne, vue du dessus) | T001, T007, T009, T011, T015, T016, T018 |
| FR-009 à FR-011 (candidats affichés, couleurs) | T004, T005, T006, T008, T011, T030 |
| FR-012 à FR-017 (positions, vues croisées) | T010, T011, T018, T020 à T031 |
| FR-018, FR-019 (fiche) | T036 à T045 |
| FR-020 à FR-024 (accessibilité, repli, chargement) | T017 à T019, T026, T027, T032 à T035, T041 |
| FR-025 (Méthodologie) | T042, T046 |
| SC-001, SC-002 | T001, T009, T011, T015 |
| SC-003, SC-004 | T052 |
| SC-005 | T034, T035, T045 |
| SC-006, SC-007 | T002, T019, T048, T051 |
| SC-008 | T047 |

---

## Implementation Strategy

### MVP : US1

T001, T002, Foundational, puis T009 à T014 donnent déjà une section utilisable : radar filtrable, accessible, sans dépendance chargée. T015 à T019 y ajoutent la colonne. S'arrêter là pour valider avec le propriétaire avant les vues croisées.

### Livraison par pull requests

| Pull request | Tâches | Ce que voit le visiteur |
|---|---|---|
| 1 | T001, T002, T004 à T014, T047 | nouvelle palette ; radar filtrable en mode complet |
| 2 | T003, T015 à T019, T032, T033, T048 | colonne en trois dimensions, animations réduites et toucher compris ; mesures |
| 3 | T020 à T031, T034, T035, T046 | sujets croisés, Méthodologie ; clavier, repli et 320 px vérifiés |
| 4 | T037 à T045, T049, T050 | fiche, avertissement décrit dans la Méthodologie, vérification d'ensemble |

T047 part avec la première pull request et T048 avec la colonne : la vie privée et la performance sont contrôlées avant chaque mise en ligne, pas après. `pnpm verify` passe avant chaque pull request ; T050 y ajoute la relecture finale des exigences.

T032 et T033 partent avec la colonne : sans elles, la scène serait en ligne sans respecter la préférence d'animations réduites.

T051 précède la fusion de la pull request 2, première à livrer la scène, et se refait après la 3 si les vues croisées l'alourdissent. T052 peut suivre la mise en ligne ; si un critère échoue, la formulation est reprise.

---

## Notes de réalisation

**Pull request 1** (2026-12-23) :

- **Choix de vue** (T011) : absent tant que la colonne n'existe pas, car il n'aurait qu'une option. Ses textes sont dans `fr.json` ; il arrive avec T018.
- **Props de `CandidatePlace`** : `cross`, `sheetOf` et `loadScene` ne sont pas déclarées avant les tâches qui les utilisent (T027, T042, T017).
- **`RadarTable`** a une prop de plus que le contrat, `defaultOpen`, pour le tableau déplié quand le radar est impossible.
- **Légende de la vue du dessus** : l'étoile et le pointillé y sont expliqués, comme le demande le contrat, alors que le texte figé du radar les explique déjà juste au-dessus.
- **SC-006** : la référence de T002 varie plus que les 5 % à détecter sur 5 visites ; méthode conseillée pour T048 dans [mesures.md](mesures.md).

**Pull request 2** (2026-12-24) :

- **Mouvement d'ambiance borné** (T016, T032) : la rotation lente et les particules s'arrêtent après 5 secondes, et la rotation dès la première action. La maquette bougeait sans fin ; WCAG 2.2.2 exige alors un bouton de pause. La boucle de rendu s'arrête ensuite, ce qui économise aussi la batterie.
- **Atténuation** (T016) : un candidat non affiché est peint d'un mélange de `--color-fg-muted` et du fond, opaque. Un seul maillage dessine ainsi tous les points, sans tri.
- **`SceneHandle.setReducedMotion`** (T033) s'ajoute au contrat, pour suivre la préférence en direct. `onPick` et `onHover` ne sont pas déclarées avant T040.
- **WebGL 2 vérifié avant le téléchargement** (T017) : un appareil qui le refuse ne charge pas le moteur.
- **Choix de vue pendant le chargement** (T018) : « Vue du dessus » est marquée active tant que le radar est affiché, puis « Colonne » le devient. Aucun bouton n'apparaît après coup, donc rien ne se décale.
- **Noms dans la scène** (T017) : à gauche de leur étage ; sous 480 px de cadre, sur deux colonnes en haut, car ils couvriraient la colonne. Un nom de sujet non clé qui en recouvrirait un autre est masqué ; le tableau les donne tous.
- **Repères 25, 50 et 75 %** au pied de la colonne, comme sur le radar et la maquette.
- **Motifs de trait** : partagés avec le radar (`SERIES_DASH` dans `RadarChart/geometry.ts`), dont le rendu reste identique à l'instantané.
- **Tirage de SC-001** : déplacé dans `src/lib/results/arbitrary.ts`, commun à T009 et T015.
- **Reste avant fusion** : T051, fluidité sur un vrai téléphone.

**Pull request 3** (2026-12-24) :

- **Section rendue après le classement** (T048) : avec les vues croisées, le classement s'affichait 5,2 % plus tard, au-dessus du seuil de SC-006. `ResultsApp` diffère maintenant la section d'un rendu (`useDeferredValue`), et le classement s'affiche plus tôt qu'avant la 015. Détail dans [mesures.md](mesures.md).
- **Repère vertical du répondant** (T028, T029) : à un sujet, un trait fin de sa couleur descend du losange à travers les lignes, comme sur la maquette v4. Il marque sa position et ne mène à aucun candidat (FR-016).
- **Fils jusqu'au sol** (T028) : à trois sujets, un fil vertical par point donne la profondeur, comme sur la maquette. Aucun ne relie deux points.
- **Noms dans les vues croisées** (T028) : le nom d'un candidat affiché est souligné de sa couleur, sans pastille, qui passait pour un second point. Le nom d'un candidat non affiché est masqué s'il n'a pas de place ; la liste et le tableau le donnent.
- **Non classés** : point plus atténué et nom en italique, expliqué par la légende. L'atténuation seule ne les distinguait pas des classés non affichés.
- **Pôles sur un cadre étroit** : à un et deux sujets, ils passent sous la zone des points, avec une flèche.
- **`PositionTable`** a une prop de plus que le contrat, `defaultOpen` : le tableau est déplié tant que la scène n'est pas affichée, chargement compris. `onOpen` n'est pas déclarée avant T043.
- **`PlaceScene`** reçoit `cross` et `rowButton` ; ce dernier garde les règles de choix des candidats dans `CandidatePlace`. Les textes superposés sont décrits dans `sceneTexts.ts`.
- **Contrastes élevés** (T034) : la sélection prend les couleurs du système ; la scène garde les siennes, fond compris.
- **Lien vers la Méthodologie** : la nouvelle partie a l'ancre `#place`. Le paragraphe sur l'avertissement vient avec la fiche (T042).
- **Reste** : T051 est à refaire sur un vrai téléphone avec les vues croisées.

**Pull request 4** (2026-12-24) :

- **Choix au pointeur** (T040) : pas de `Raycaster` de three.js, mais un calcul à l'écran équivalent (`PlaceScene/pick.ts`, pur et testé) : le point dessiné sous le pointeur, celui de devant s'il y en a plusieurs, sinon le plus proche à 12 px. Le radar utilise la même règle. Le choix se fait au `click` : au doigt, une fiche ouverte dès le relâchement recevrait le clic qui suit.
- **Nom au survol** : le nom du point survolé est écrit à côté, comme sur la maquette. Sans lui, un candidat non affiché resterait anonyme dans la colonne.
- **Place des points** (T041, T044) : un petit relais, `PlaceScene/locator.ts`, est tenu à jour par la scène ou par le radar. Les boutons et la fiche s'y placent sans que la section soit rendue de nouveau. La fiche suit donc son point quand la scène tourne.
- **Cadre du radar** (T044) : `CandidatePlace/RadarFrame.tsx` lit le dessin sans le modifier (instantané de T001 identique). Sur petit écran, il couvre aussi la liste numérotée des sujets, pour que la fiche laisse voir le radar.
- **`PlaceSheet`** a une prop de plus que le contrat, `inline` : sans scène, une vue croisée n'a pas de cadre, et la fiche se place au-dessus du tableau. Son contenu défile si elle dépasse le cadre ; en bas d'un cadre étroit, elle en occupe trois cinquièmes au plus.
- **Point de la fiche ouverte** : cerclé, comme sur la maquette, sans changer de taille (FR-007).
- **Retour du focus** : au point ou au bouton du tableau d'origine. Si ce point n'est plus dessiné, au point qui porte l'arrêt de tabulation. Un changement de vue ou de sujets ferme la fiche sans déplacer le focus.
- **Token** `--place-sheet-width` (18rem) : dans un cadre de 640 px, la fiche tient d'un côté ou de l'autre sans couvrir son point.
- **Relecture des exigences** (T050) : FR-001 à FR-025 relues une par une, aucun écart autre que ceux notés dans ces quatre listes. Toutes les étapes de `pnpm verify` passent.
- **Reste, par le propriétaire** : T051 (fluidité sur un vrai téléphone) et T052 (test avec 5 personnes).
