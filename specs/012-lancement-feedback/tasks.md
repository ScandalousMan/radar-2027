---

description: "Liste des tâches — 012 Lancement public et boucle de feedback"
---

# Tasks: Lancement public et boucle de feedback

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: requis (Principe V ; SC-003 exige un test bloquant en CI). Vitest avec `</dev/null`.

**Garde-fous** : aucune donnée de position, question ou règle modifiée (gel 010 T018) ; rien
dans `src/core` ; aucun script tiers ; aucun champ de mesure hors contrat
(contracts/measurement-events.md § 2) ; aucun son audible ; textes dans `fr.json`.

**Lots** (≤ 15 tâches chacun, plan § Livraison) : **A1** T001–T015 et **A2** T016–T030
(production le 17/12, avec T054 : message aux testeurs, sans code) ; **B** T031–T038 (21/12) ;
**C1** T039–T048 et **C2** T049–T053, T055 (après le 22/12 possible).

## Phase 1 : Setup

- [x] T001 Ajouter `@axe-core/playwright` en dépendance de développement (`pnpm add -D`), vérifier `pnpm-lock.yaml` et la configuration pnpm de `pnpm-workspace.yaml`
- [x] T002 [P] Créer `src/lib/site.ts` (`url`, `repoUrl`, `contactEmail`, `measure { websiteId, endpoint, hosts }`, lecture de `NEXT_PUBLIC_MEASURE_HOSTS` et `NEXT_PUBLIC_MEASURE_WEBSITE_ID`, défauts de data-model.md § 2) et son test `src/lib/site.test.ts`
- [x] T003 [P] Documenter `NEXT_PUBLIC_MEASURE_HOSTS` et `NEXT_PUBLIC_MEASURE_WEBSITE_ID` (facultatives, jamais requises) dans `.env.example`
- [x] T004 Action du propriétaire, à demander à adrien : créer le compte Umami Cloud **région UE** (offre Hobby), ajouter le site `radar-2027-six.vercel.app`, communiquer l'identifiant de site et l'adresse de collecte affichée ; reporter l'identifiant dans `src/lib/site.ts` et consigner région, limites et adresse dans research.md § R1

## Phase 2 : Foundational (bloquant pour US1 à US3)

- [x] T005 Ajouter le projet Playwright `mobile` (Chromium, 375 × 812, `isMobile`, `hasTouch`, `grep: /@parcours/`) dans `playwright.config.ts`
- [x] T006 Étiqueter `@parcours` les cinq parcours du Principe V dans `e2e/home.spec.ts`, `e2e/questionnaire.spec.ts`, `e2e/results.spec.ts` (sujets, court, complet, résultats, lien partagé) et extraire l'assertion « aucun défilement horizontal » dans `e2e/fixtures/` pour la réutiliser à chaque étape ; retirer le commentaire SC-006 obsolète de `e2e/questionnaire.spec.ts`
- [x] T007 Ajouter au build de test de `.github/workflows/ci.yml` `NEXT_PUBLIC_MEASURE_HOSTS=localhost` et un identifiant de site factice ; exécuter les projets `chromium` et `mobile` à l'étape e2e

**Checkpoint** : `pnpm e2e` passe sur `chromium` et `mobile` avant toute nouvelle fonction ; les défauts mobiles trouvés sont corrigés en T013.

## Phase 3 : User Story 1 — Prêt au lancement (P1) 🎯 MVP

**Goal**: adresse publique, parcours mobile, aperçu de partage, mentions légales, confidentialité, contact, couverture expliquée.

**Independent Test**: navigateur non connecté, 375 px, adresse publique : accueil → sujets → court → résultats → partage, puis mentions légales et contact (spec US1).

- [x] T008 [P] [US1] Créer `e2e/a11y.spec.ts` (`@parcours`) : axe (`@axe-core/playwright`) sur accueil, sujets, mode, questionnaire, fin, résultats, méthodologie, mentions légales, confidentialité, journal, thèmes clair et sombre ; échec sur `serious` ou `critical` (contracts/pages-and-metadata.md § 6)
- [x] T009 [P] [US1] Créer `e2e/launch.spec.ts` (`@parcours`) : liens du pied de page sur chaque page, contenu minimal des mentions (éditeur, hébergeur, contact), `mailto:` du contact, métadonnées `og:title`/`og:description`/`og:image` sur `/` et `/resultats`, image servie en `image/png` (pages-and-metadata.md § 2–3)
- [x] T010 [P] [US1] `InsufficientList` : champ `coverage` par ligne, « Couverture : NN % des questions », introduction révisée (cause : positions publiques sourcées, règle identique pour tous, lien méthodologie) dans `src/ui/InsufficientList/InsufficientList.tsx`, stories et test ; clés `results.insufficient.*` et `ui.insufficientList.*` de `src/i18n/messages/fr.json`
- [x] T011 [US1] Passer `candidates[].coverage` du jeu publié aux lignes « Données insuffisantes » dans `src/lib/results/view-model.ts` (+ test) et `src/app/resultats/ResultsApp.tsx`
- [x] T012 [US1] Pied de page de `src/ui/PageShell/PageShell.tsx` : Méthodologie · Journal des changements · Mentions légales · Confidentialité · Contact (`mailto:` de `site.contactEmail`), retrait du lien mort `/a-propos`, cibles `min-h-touch`, retour à la ligne mobile ; stories et `PageShell.test.tsx` mis à jour ; clés `common.footer.*`
- [x] T013 [US1] Corriger les débordements et cibles trop petites révélés par le projet `mobile` et par axe (T005, T008) dans les composants `src/ui/*` concernés, avec stories à 375 px
- [x] T014 [P] [US1] Page `src/app/mentions-legales/page.tsx` : éditeur (Adrien Guémy, particulier, sans activité commerciale), directeur de la publication, hébergeur Vercel Inc. (adresse recopiée de la page légale de Vercel), contact ; métadonnées ; clés `legal.*`
- [x] T015 [P] [US1] Page `src/app/confidentialite/page.tsx` : ce qui est mesuré (catalogue et champs du contrat), ce qui ne l'est jamais, Umami Cloud UE, 6 mois, sans cookie, opposition (DNT, GPC, bloqueur), signalements publics sur GitHub, e-mails (traitement, masquage, non-publication), droits et contact ; clés `privacy.*` ; vérifier au préalable dans la documentation Umami la non-conservation des IP (research R9)
- [X] T016 [P] [US1] Script `scripts/og/render.ts` (Playwright capture un gabarit HTML aux tokens, 1200 × 630, < 150 Ko) ; produire et commiter `src/app/opengraph-image.png` et `src/app/twitter-image.png` avec leurs fichiers `.alt.txt` génériques
- [X] T017 [US1] Métadonnées : `metadataBase` (`site.url`), `openGraph` et `twitter: summary_large_image` dans `src/app/layout.tsx` et `src/app/page.tsx` ; image reprise sur `src/app/resultats/page.tsx` sans aucune donnée de parcours
- [X] T018 [US1] Faire passer T008 et T009 sur `chromium` et `mobile` ; `pnpm verify` vert

**Checkpoint** : US1 testable seule ; NO-GO de l'étape 0 levés sauf vérification sur l'adresse publique (T030).

## Phase 4 : User Story 2 — Mesure d'usage anonyme (P1)

**Goal**: tunnel agrégé par mode, sans aucune donnée du parcours.

**Independent Test**: trois parcours (abandon, court jusqu'au partage, complet jusqu'aux résultats), lecture du tableau agrégé, aucune requête sortante interdite (spec US2).

- [X] T019 [P] [US2] `src/lib/measure/events.ts` : type `MeasureStep` (10 noms du contrat § 1), traduction `short`/`full` → `court`/`complet`, classe d'écran (R3), `buildPayload` ; `events.test.ts` avec fast-check : clés ⊆ liste fermée, `url` sans `?` ni `#`, `data` ⊆ `{mode, version}`
- [X] T020 [P] [US2] `src/lib/measure/send.ts` : `shouldSend` pur (identifiant vide, hôte hors liste, DNT, GPC) et transport `fetch` (POST JSON, `keepalive`, `credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, différé, erreurs avalées, aucun essai ni console) ; `send.test.ts` avec espions : aucune écriture de cookie ni de stockage, aucune exception propagée
- [X] T021 [US2] `src/lib/measure/once.ts` et `index.ts` : `track`, `trackOncePerEntry` par `history.state.radarMeasured` (R7) ; tests (même entrée non recomptée, autre entrée recomptée)
- [X] T022 [US2] Relais de fin de parcours (R6) : `setOwnCompletion`/`takeOwnCompletion` dans `src/lib/measure/` (module, consommé une fois, sans stockage) ; posé au clic « Voir mes résultats » de `src/app/questionnaire/fin/page.tsx` ; tests
- [X] T023 [US2] Émettre `accueil-vu` dans `src/app/page.tsx` (composant client minimal) et `sujets-valides` à la validation des sujets dans `src/app/questionnaire/page.tsx`
- [X] T024 [US2] Émettre `questionnaire-commence` au `start` réussi de `src/app/questionnaire/mode/page.tsx` et `questionnaire-termine` (une fois par entrée) dans `src/app/questionnaire/fin/page.tsx`, avec mode et version
- [X] T025 [US2] Dans `src/app/resultats/ResultsApp.tsx` : `resultats-affiches` ou `resultats-partages-ouverts` (une fois par entrée) au rendu du classement selon le relais, version du lien décodé ; `partage` sur copie `copied` ou partage natif `shared`
- [X] T026 [US2] CSP : `connect-src 'self' <adresse de collecte confirmée en T004>` dans `vercel.json` et valeur attendue dans `e2e/headers.spec.ts`
- [X] T027 [US2] `e2e/measure.spec.ts` (SC-003, bloquant) : interception de l'adresse de collecte, séquences des 3 parcours d'US2, invariants § 2 du contrat comparés aux valeurs du parcours (fragment, réponses, sujets, identifiants, scores, rangs), aucun `Cookie`, aucune requête vers un autre hôte tiers
- [X] T028 [US2] Compléter `e2e/measure.spec.ts` : rechargement des résultats non recompté (repli de R7 si le routeur perd `history.state`, à consigner dans research.md), lien partagé compté à part, DNT sans requête, requête avortée sans erreur console ni changement de rendu
- [X] T029 [US2] `docs/indicateurs.md` : lecture du tunnel dans Umami (rapport Funnel, filtre `mode`, rapport Events), définitions et cibles des 3 indicateurs (data-model § 6), tableau hebdomadaire vide, seuil d'alerte de quota à 80 %
- [x] T030 [US2] Après fusion sur `main` : vérifier l'adresse publique (quickstart § 3, `PREVIEW_URL`), un parcours réel bureau et mobile, et l'arrivée des événements dans Umami ; consigner le résultat SC-001 dans ce fichier (fin de tasks.md)

**Checkpoint** : lot A en production (P1 complet) ; soft launch possible.

## Phase 5 : User Story 3 — Retours qualitatifs (P2)

**Goal**: signaler une erreur en 2 clics ; dire si le classement semble juste.

**Independent Test**: depuis une position affichée, « Signaler une erreur » ouvre un formulaire prérempli complet sans donnée du parcours ; « Oui / En partie / Non » incrémente le compteur (spec US3).

Lot B (21/12) : T031–T038.

- [X] T031 [P] [US3] Formulaire `.github/ISSUE_TEMPLATE/signalement-position.yml` (champs du contrat report-and-feedback § 1, étiquettes `signalement`, `a-trier`) et `.github/ISSUE_TEMPLATE/config.yml` (lien de contact `mailto:`)
- [X] T032 [P] [US3] Créer les étiquettes GitHub `signalement`, `a-trier`, `erreur-position`, `source-manquante`, `formulation`, `bug`, `hors-perimetre` (`gh label create`)
- [X] T033 [P] [US3] `src/lib/feedback/report.ts` : `buildReportUrl` → `{ github, email }` (contrat § 2–3, encodage, troncature à 3 sources, < 8 000 caractères) ; `report.test.ts` : champs présents, aucune valeur du parcours (fragment, réponse, sujets, score, rang) pour un état connu
- [X] T034 [US3] `QuestionDetail` : props `reportHref` et `reportEmailHref`, lien « Signaler une erreur » et « par e-mail » quand la position est affichée, dans `src/ui/QuestionDetail/QuestionDetail.tsx`, stories, test ; clés `ui.questionDetail.report*`
- [X] T035 [US3] `PositionCard` : second lien « par e-mail » (`reportEmailHref`) à côté de `reportHref` dans `src/ui/PositionCard/PositionCard.tsx`, stories, test
- [X] T036 [US3] Comparaison : détail par question dépliable par thème, avec source et liens de signalement (`src/ui/ComparisonDetail/`, `src/ui/PositionEvidence/`), stories, test, e2e
- [X] T037 [US3] Brancher `buildReportUrl` dans `src/app/resultats/ResultsApp.tsx` (fiche candidat et comparaison, sources du fichier de détail, version affichée) et dans `src/app/methodologie/candidats/[id]/page.tsx` (remplace l'usage de `governance.reportIssueUrl`)
- [X] T038 [US3] E2E `@parcours` dans `e2e/results.spec.ts` : depuis la fiche et la comparaison, le lien ouvre `issues/new?template=signalement-position.yml` avec les 6 champs attendus, sans `#` ni réponse (SC-004, 2 clics)

Lot C1 : T039–T041.

- [X] T039 [P] [US3] Composant `src/ui/FairnessPrompt/` (contrat § 5) : question, Oui / En partie / Non, état merci `aria-live`, lien e-mail facultatif ; props `onVerdict`, `mailtoHref` ; stories (question, merci × 3, sombre) et test ; clés `ui.fairnessPrompt.*`
- [X] T040 [US3] `src/lib/feedback/verdict.ts` : objet de l'e-mail (verdict, mode, version, sans corps) et nom d'étape `verdict-*` ; tests ; brancher `FairnessPrompt` dans `src/app/resultats/ResultsApp.tsx` après la liste « Données insuffisantes », avant le partage, avec `track`
- [X] T041 [US3] E2E : clic « En partie » → événement `verdict-en-partie` avec mode, lien e-mail sans réponse ni fragment, un seul verdict par affichage (`e2e/measure.spec.ts`, `e2e/results.spec.ts`)

**Checkpoint** : US3 testable seule (signalement d'abord, micro-feedback ensuite).

## Phase 6 : User Story 4 — Boucle produit hebdomadaire (P2)

**Goal**: retours triés, corrigés par le pipeline existant, visibles dans un journal public.

**Independent Test**: deux signalements fictifs suivis selon la procédure jusqu'à une entrée de journal visible (spec US4).

- [X] T042 [P] [US4] Schéma zod `JournalEntry` dans `scripts/data/lib/schema/journal.ts` et chargement facultatif dans `scripts/data/lib/corpus.ts` ; tests de schéma
- [X] T043 [US4] Règle de validation « une entrée de journal par version publiée, date = `publishedAt` » dans `scripts/data/lib/rules/` (inscrite dans `rules/index.ts`) ; test avec fixtures (entrée manquante, date fausse, version en double)
- [X] T044 [US4] Rédiger `data/corpus/journal.yaml` pour v1 à v6 depuis l'historique git et les PR de publication (#19, #23, #24, #28, #41, #50) ; `pnpm data:validate` vert (PR de données distincte si la constitution l'exige)
- [X] T045 [US4] Lecture serveur `src/lib/journal/load.server.ts` (+ test) et page `src/app/journal/page.tsx` (version décroissante, date, résumé, changements, liens `#n` vers les tickets) ; clés `journal.*` ; ajouter le lien « Journal des changements » au pied de page (reporté de T012), `/journal` à `e2e/a11y.spec.ts` et `e2e/launch.spec.ts`
- [X] T046 [US4] `docs/rituel-hebdomadaire.md` : 30 minutes chronométrées, relevé des indicateurs, tri par étiquettes, décisions, renvoi vers la recherche 008 et la relecture, publication, entrée de journal, masquage des données personnelles, campagne orientée (le volume n'est pas une preuve), propos injurieux
- [X] T047 [US4] Lier `data:publish` au journal : message d'aide de `scripts/data/publish.ts` rappelant d'ajouter l'entrée (la règle T043 bloque sinon) ; mention dans `data/README.md`
- [X] T048 [US4] Répétition de la procédure avec deux signalements fictifs (tickets étiquetés puis fermés), consigner la durée et les écarts à la fin de ce fichier

## Phase 7 : Polish & Cross-Cutting

- [X] T049 [P] Mettre à jour `README.md` (adresse publique, mesure, signalement, journal) et la page méthodologie si elle décrit la vie privée (`src/app/methodologie/page.tsx`)
- [X] T050 [P] Vérifier la taille : module de mesure < 2 Ko compressés, image OG < 150 Ko ; consigner
- [X] T051 Relire `fr.json` : aucune chaîne en dur ajoutée, test `src/i18n/messages.test.ts` vert
- [X] T052 Exécuter `quickstart.md` § 1 à 5 en entier ; `pnpm verify` vert
- [X] T053 Mettre les lignes NO-GO de l'étape 0 de `spec.md` à leur état réel (GO/NO-GO) avec date
- [ ] T054 Préparer le message aux 10 testeurs (canal direct, 4 sensibilités au moins, SC-002) dans `docs/soft-launch.md`, à envoyer par adrien
- [X] T055 PR(s) par lot avec cases de conformité I à VII ; rebase sur `main` avant push

## Dependencies & Execution Order

- **Setup (T001–T004)** : T004 dépend d'adrien ; il bloque seulement T026 (CSP) et T030. Tout le reste peut avancer avec l'adresse documentée.
- **Foundational (T005–T007)** : bloque US1 à US3 (profil mobile et build de test).
- **US1** et **US2** : indépendantes après la Phase 2 ; elles partagent `ResultsApp.tsx` (T011, T025) : faire T011 avant T025.
- **US3** : T033 avant T034–T037 ; T037 dépend de T034–T036 ; micro-feedback (T039–T041) dépend de T021 (mesure).
- **US4** : T042 → T043 → T044 → T045 ; T046 indépendante ; T048 dépend de T031, T032, T045, T046.
- **Polish** : après les lots concernés.

## Parallel Example

```text
Lot A1 : T002, T003 ensemble ; puis T008, T009, T010, T014, T015, T016 en parallèle (fichiers distincts).
Lot A2 : T019 et T020 en parallèle ; puis T021 → T022 → T023/T024/T025.
Lot B : T031, T032, T033 en parallèle ; puis T034, T035, T036 en parallèle ; puis T037, T038.
Lot C1 : T039 et T042 en parallèle ; T046 à tout moment.
```

## Implementation Strategy

1. **MVP = US1 + US2** (lot A, production le 17/12) : c'est la condition du soft launch.
2. Soft launch du 17 au 20/12 avec retours par canal direct (T054).
3. **Lot B** le 21/12 : « Signaler une erreur » + correctifs ; ouverture le 22/12.
4. **Lot C** ensuite : micro-feedback, journal, rituel ; premier rituel la semaine du 28/12.
5. Lots de ≤ 15 tâches, `pnpm verify` vert à la fin de chaque lot, une PR par lot.

## Écarts et constats d'implémentation

### Lot A1 (2026-12-13)

- **T004** faite le 2026-12-13 : nouveau compte gratuit, région UE confirmée par adrien.
- **T009** : le test d'aperçu de partage est marqué `fixme` jusqu'à T016–T017 ; à réactiver en T018.
- **T012** : pas de lien « Journal des changements » tant que `/journal` n'existe pas (un lien mort
  remplacerait l'autre) ; reporté dans T045. De même `/journal` n'est pas encore analysé par axe.
- **T013** : aucun débordement ni violation axe `serious`/`critical` sur les données de test, aucun
  débordement ni bouton sous 44 px à 375 px sur les données réelles : pas de correctif de composant ;
  stories 375 px ajoutées à `PageShell` et `InsufficientList`.
- **T015** : la documentation Umami indique une localisation déduite jusqu'à la ville (FR-007 et la
  constitution ne parlent que du pays), une région UE qui ne couvre que le stockage des statistiques,
  et des adresses IP possibles dans les journaux techniques : la politique le dit (research R9).
  La politique décrit la mesure (A2) et le verdict (C1) avant leur mise en ligne.
  Textes des mentions et de la confidentialité à valider par adrien.

### Lot A2 (2026-12-13)

- **T016** : images et textes alternatifs produits par `pnpm exec tsx scripts/og/render.ts` (71 Ko).
- **T017** : redéfinir `openGraph` sur `/resultats` écartait l'image héritée de la racine ; elle est
  reprise des métadonnées parentes.
- **T022** : « Voir mes résultats » était un `<a>` (rechargement complet) qui aurait perdu le relais
  de R6 ; c'est maintenant un lien Next. Une reprise du même questionnaire ne compte pas un nouveau
  `questionnaire-commence` (biais consigné dans `docs/indicateurs.md`).
- **T026** : `site.test.ts` vérifie que la CSP de `vercel.json` porte l'origine de collecte.
- **T027** : les tests e2e exigent le build de test ; script `build:e2e`, utilisé par `pnpm verify`
  et la CI. Les trois tests de trafic existants admettent la seule requête de mesure, champs fermés
  (`e2e/fixtures/measure.ts`) ; les projets e2e résolvent l'adresse de collecte en local.
- **T028** : Next conserve `history.state.radarMeasured` (rechargement et retour non recomptés) : le
  repli de R7 n'est pas nécessaire.
- **T030** : à faire après fusion sur `main` (mise en production).

### T030 — vérification de l'adresse publique (2026-12-13, après fusion de #52, commit `29c81fc`)

Adresse `https://radar-2027-six.vercel.app`, déploiement Vercel réussi.

- **En-têtes** : `PREVIEW_URL=… playwright test --project=preview` vert ; CSP avec
  `connect-src 'self' https://gateway.umami.is`.
- **Réponses** : `/`, `/resultats`, `/mentions-legales`, `/confidentialite`, `/methodologie`,
  images de partage : 200 sans redirection (images en `image/png`, 71 Ko) ; métadonnées
  `og:*` et `twitter:*` génériques sur `/` et `/resultats`.
- **Parcours réel** (navigateur intégré de l'agent, parcours court, 25 questions), bureau puis
  mobile (375 px, tactile) : accueil → sujets → mode → questionnaire → résultats → partage,
  sans défilement horizontal ; seuls les termes de glossaire en ligne font moins de 44 px.
  Couverture affichée sous « Données insuffisantes ». Mentions légales, confidentialité et lien
  de contact présents (mobile).
- **Mesure** : `accueil-vu`, `sujets-valides`, `questionnaire-commence`, `questionnaire-termine`,
  `resultats-affiches`, `partage`, `resultats-partages-ouverts` envoyés ; collecte en 200, envois
  acceptés par Umami (réponse avec `sessionId`, pas un rejet de robot ; corps non lu pour
  `accueil-vu` et `resultats-partages-ouverts`, statut 200 seul). Corps sans `?` ni `#`.
  Rechargement d'un lien partagé : aucun renvoi.
- **Limites** : le navigateur intégré refuse le presse-papiers : la copie a été simulée pour
  déclencher `partage` (sans elle, le repli « sélectionnez le lien » s'affiche, sans événement).
  Parcours complet, aperçu dans une vraie messagerie et appareil physique non essayés.
- **Trafic de test** : environ 13 événements le 13/12 au soir, à exclure des indicateurs.
- **Tableau de bord Umami** : arrivée des événements confirmée par adrien le 2026-12-14.
  T030 close.
- **SC-001** (lignes NO-GO de l'étape 0) : mobile, aperçu de partage, mentions légales et contact
  vérifiés ci-dessus ; accessibilité couverte par `e2e/a11y.spec.ts` en CI (#52), non rejouée sur
  l'adresse publique. Restent : validation des textes légaux par adrien, essai de l'aperçu dans une
  messagerie, mise à jour du tableau de `spec.md` (T053).

### Lot B (2026-12-14)

- **T031** : le lien de contact de `config.yml` pointe vers `/mentions-legales` (qui porte le
  `mailto:`) et non vers un `mailto:` : la documentation GitHub ne montre que des adresses web. Le
  formulaire et le sélecteur n'existent qu'après fusion sur `main` : à essayer alors.
- **T036** non faite : la comparaison n'affiche que des scores par thème, aucune position, et il n'y a
  pas de « cellule ouverte ». Les liens de signalement sont dans la fiche (à un « Retour » de la
  comparaison) et la méthodologie. À décider par adrien : en rester là, ou ajouter le détail par
  question à la comparaison (nouvelle fonction).
- **T037** : sources indisponibles (fichier de détail en erreur) : le lien est proposé sans sources.
  `governance.reportIssueUrl` reste utilisé par le bouton général de la page méthodologie.
- **T038** : couvre la fiche seulement (voir T036).

### Lot C1 (2026-12-14)

- **T039** : la question n'est pas posée quand aucun candidat n'est classé (rien à juger).
  `FairnessPrompt` reçoit en plus `defaultVerdict` : `ResultsApp` garde le verdict pour qu'un
  aller-retour vers une fiche ou une comparaison ne repose pas la question.
- **T040** : placé après le bloc « Comparaison », juste avant le partage.
- **T041** : le titre de la question contenant « Classement », les sélecteurs E2E du titre du
  classement passent en `exact: true`.
- **Signalement en production** (vérifié le 2026-12-14, connecté, sans envoi) : titre, question,
  énoncé, candidat, valeur, source et version préremplis ; correction et source à l'appui vides ;
  étiquettes `signalement` et `a-trier` posées.

### Lot C2 (2026-12-14)

- **T043** : la règle `JOURNAL` refuse aussi une entrée pour une version non publiée (elle
  apparaîtrait sur le site). Elle est muette sans `journal.yaml`, mais le build de `/journal` échoue.
- **T044** : contenu tiré des différences entre les fichiers publiés v1 à v6 ; aucun ticket lié.
  Même PR que le code : la constitution n'exige une PR distincte que pour les positions et sources.
- **T045** : `src/` n'important pas `scripts/`, `load.server.ts` lit le YAML sans le revalider
  (`data:validate` le fait). `journal` ajouté aux listes d'URL admises de deux tests de trafic.
- **T048** : répétition faite par l'agent le 2026-12-14, 22 h 50 à 22 h 51, tickets #57 (étiqueté
  `erreur-position`) et #58 (`hors-perimetre`), fermés « not planned ». Environ 20 secondes de
  commandes : ce n'est pas la durée d'un rituel réel (lecture, recherche, relecture), à chronométrer
  la semaine du 28/12. Aucune position modifiée, donc ni publication ni entrée de journal réelles
  (règle couverte par les tests). Écarts : tickets créés par `gh`, le formulaire web n'a pas été
  rempli ; `gh issue list` était vide juste après la création ; `data:publish` sans
  `--min-coverage 8` proposerait une banque différente de la v6 (k = 6, 115 questions) : ajouté à la
  procédure.
- **T050** : module de mesure 1,3 Ko compressé (gzip, 2,7 Ko minifié) ; images de partage 72 Ko.
- **T052** : `pnpm lint`, `typecheck`, `data:validate`, 1 474 tests (1 ignoré), Storybook, build et
  132 e2e verts ; en-têtes de l'adresse publique verts. Le premier passage e2e a échoué en 404, un
  autre serveur occupant le port 3000. Quickstart § 3 : parcours réel et pied de page repris de T030 ;
  aperçu dans une messagerie non essayé. § 4 : couvert par les e2e, pas refait à la main.
  `/journal` n'est en production qu'après fusion.

### Validations du propriétaire (2026-12-20)

- **Mentions légales** : texte validé tel quel.
- **Confidentialité** : texte validé, avec l'ajout du responsable du traitement et de la base légale
  (intérêt légitime).
- **Journal des changements** (v1 à v6) : texte validé tel quel.
- **Aperçu de partage en messagerie** : essai validé. Étape 0 : toutes les lignes NO-GO sont
  traitées le 20/12, après l'échéance de SC-001 (18/12).
- **T054** : message pas encore envoyé ; adrien l'envoie le 21/12, après un dernier essai.

### T036 (2026-12-20)

- adrien choisit d'ajouter le détail par question à la comparaison. La comparaison n'avait pas de
  « cellule ouverte » : un bloc dépliable par thème, sous le tableau, montre pour chaque candidat la
  position, le palier d'accord, la preuve, la citation, la source et le signalement. Questions
  répondues seulement, groupées comme la fiche (une fois chacune, thème principal). Les fichiers de
  détail ne sont chargés qu'au premier dépliage. 005 : complète FR-019, lien de partage inchangé.
