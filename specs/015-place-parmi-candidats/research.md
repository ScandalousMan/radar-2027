# Research — 015 Votre place parmi les candidats

Phase 0 du plan. Format : décision, justification, alternatives écartées. Mesures faites le
2026-12-23 sur la version 8 des données et sur la maquette v4 (locale, non versionnée).

## R1 — Moteur de la scène : three.js, chargé à la demande

**Décision** : ajouter `three` 0.187.0 (MIT, sans dépendance transitive) et `@types/three` 0.187.0 en
développement, versions exactes. Un seul module l'importe (`src/ui/PlaceScene/engine`), lui-même
atteint par `import()`. La 0.188.0, publiée deux jours avant ce plan, est écartée par prudence.

**Justification** : la maquette validée par le propriétaire repose sur three.js (points éclairés, plans
translucides, transitions de caméra) ; le même moteur évite de revalider le rendu. Poids mesuré dans la
maquette, après élagage : **environ 145 Ko compressés**, contre 257 Ko pour tout le JavaScript de la page
de résultats aujourd'hui. Ce poids n'est payé que par les visiteurs qui atteignent la section (R3).

**Alternatives écartées** :
- *Canvas 2D et projection maison* : aucun poids ajouté, mais profondeur, occlusion et éclairage à
  réécrire et à maintenir, et un rendu différent de celui qui a été validé.
- *OGL* : plus léger, mais dernière version de janvier 2025.
- *React Three Fiber* : une dépendance de plus pour une scène unique et impérative.

## R2 — Repli sans affichage 3D

**Décision** : la scène exige WebGL 2 (`canvas.getContext('webgl2')`). La section a un état
`sceneStatus` : `idle` → `loading` → `ready`, ou `unavailable` (contexte refusé, module non chargé,
erreur à la création, contexte perdu).

| État | Sans sujet choisi | Avec sujets choisis |
|---|---|---|
| `idle`, `loading` | radar | tableau des positions |
| `ready` | colonne ou radar, selon la vue | scène et tableau repliable |
| `unavailable` | radar ; bouton « Colonne » retiré | tableau des positions, déplié |

Aucun message d'erreur : le bouton « Colonne » n'existe simplement pas (US4 3). Le contexte perdu
ramène au repli sans tentative de reprise.

**Justification** : FR-023. Chromium sans écran fournit WebGL 2 (SwiftShader, vérifié avec Playwright
1.65) et le refuse avec `--disable-3d-apis` : les deux branches sont donc testables en CI.

**Alternatives écartées** : `failIfMajorPerformanceCaveat` (basculerait aussi la CI et des machines
capables) ; reprise après perte de contexte (rare, coûteuse à tester).

## R3 — Quand charger la scène

**Décision** : un `IntersectionObserver` sur la section, marge de 400 px, déclenche `import()` une seule
fois. Le radar occupe la place en attendant. Le cadre a une hauteur réservée par token, commune à la
scène et au radar minimum, pour limiter le saut de mise en page. Sans `IntersectionObserver`, le
chargement part au montage.

**Justification** : FR-024, SC-006. Le calcul des positions et les contrôles restent dans le lot
principal ; seuls le moteur et la scène sont différés.

**Alternatives écartées** : `next/dynamic` seul (charge au montage, pas à l'approche) ; bouton « Voir en
3D » (contraire à « colonne par défaut »).

## R4 — Positions dans le cœur, en rationnels exacts

**Décision** : nouveau module pur `src/core/position`, dérivé des `QuestionScore` du `Scoreboard`.

- Contribution d'une question : `polarité × valeur / 2`, dans [−1, +1]. +1 est le pôle `positive`.
- Position : moyenne sur les questions dont le sujet est le **thème principal** (`themeIndices[0]`),
  minimum `MIN_THEME_QUESTIONS` = 2, sinon `null` (FR-012).
- Candidat : seulement les questions répondues par le répondant et connues du candidat.
- Plus proche : distance euclidienne, comparée au carré et en `Ratio`, donc ex æquo exacts.
- Écart entre proximité et accord (FR-019) : `proximité = 1 − |u′ − c| / 2`, où `u′` est la position du répondant sur les
  mêmes questions que le candidat ; signalée si `proximité − accord > 1/5` strictement.
  Cause (décision du 2026-12-23) : réponses opposées si les écarts vont dans les deux sens, sinon questions où le
  sujet est secondaire.
- Troisième cause (décision du 2026-12-23, après analyse) : la fiche montre `u`, moyenne de **toutes** les réponses du
  répondant sur le sujet, et non `u′`. Si le seuil n'est pas dépassé avec `u′` mais l'est avec `u`, l'écart vient des
  questions où la position du candidat est inconnue. Sans cette cause, un écart visible sur six resterait
  inexpliqué. Sur la v8 (1 200 résultats simulés, réponses au hasard), les avertissements se répartissent en
  80 % de réponses opposées, 3 à 5 % de thème secondaire et 16 % de positions inconnues.
- Côté (FR-020) : `|p| ≤ 1/5` entre les deux, `≤ 3/5` plutôt, au-delà nettement.

`BankQuestion` ne porte pas encore la polarité, pourtant publiée depuis la v1 : le champ `polarity` est
ajouté, ainsi que `axis` sur `BankTheme`.

**Justification** : principe III ; mêmes rationnels que le score, donc seuils sans erreur d'arrondi. La
distance euclidienne est celle que l'œil lit dans un plan ou un espace, et celle de la maquette.

**Alternatives écartées** : calcul dans `src/lib/results` (métier hors du cœur) ; distance de Manhattan
(ne correspond pas à la distance affichée) ; flottants (ex æquo instables).

**Conséquence** : une position connue implique un accord connu, car l'accord compte au moins les mêmes
questions. Propriété testée.

## R5 — Qui peut être « le plus proche »

**Décision** : le plus proche est cherché parmi les candidats **dessinés** : les classés dans la vue à un
sujet, tous ceux dont les positions sont connues dans les vues à deux et trois sujets, non classés
compris. Dans la colonne (FR-007), seuls les candidats classés comptent.

**Justification** : un point visiblement plus proche mais non mis en avant serait lu comme une erreur.
La maquette validée fait de même. La légende ajoute « non classé » au nom concerné.

**Alternatives écartées** : limiter aux classés dans toutes les vues.

## R6 — Mode complet seulement, et couverture des vues croisées

**Décision du propriétaire** (2026-12-23) : la visualisation ne s'applique pas au mode court. `placeView`
renvoie `null` dans ce mode et la page garde le radar des trois premiers candidats, tel quel.

**Mesure** (v8, 17 candidats, toutes questions répondues) :

| Mode | Positions inconnues | Candidats placés, 1 / 2 / 3 sujets (médiane) | Minimum à 3 sujets |
|---|---|---|---|
| Complet | 64 sur 306 (21 %) | 14 / 11 / 9 | 3 |
| Court, pour mémoire | 126 sur 306 (41 %) | 10 / 6 / 4 | 0 |

Chaque vue croisée affiche « N candidats placés sur M » et la liste des positions inconnues. Un répondant
qui passe beaucoup de questions peut encore obtenir une vue sans candidat : elle garde alors les axes et
le répondant et dit « Aucun candidat n'a de position connue sur ces sujets à la fois. Retirez-en un. »

À un sujet, la ligne d'un classé à position inconnue reste, sans point : les noms des lignes remplacent la
liste des candidats, et 11 à 19 % des positions des trois premiers sont inconnues sur un sujet donné (v8,
1 200 résultats simulés). Sans sa ligne, un candidat affiché ne pourrait plus être décoché.

**Alternatives écartées** : désactiver d'avance les combinaisons vides (règle opaque).

## R7 — Palette

**Décision du propriétaire** (2026-12-23) : vert de l'application pour les sujets clés, blanc pour les
autres, et une palette nouvelle, accessible aux personnes daltoniennes.

**Conséquence** : la série 1 actuelle est exactement ce vert (`#0f766e` et `#2dd4bf`). Les quatre séries
sont donc renouvelées, pour tout le site : un candidat garde ainsi les mêmes couleurs d'emplacement dans
la section, la fiche et la comparaison.

| Rôle | Token | Clair | Sombre |
|---|---|---|---|
| Sujet clé | `--color-accent` (existant) | `#0f766e` | `#2dd4bf` |
| Autre sujet | `--color-fg` (existant) | `#1c1c1e` | `#f2f2f3` |
| Répondant | `--color-you` (nouveau) | `#a57710` ocre doré | `#ecbe24` ocre doré |
| Candidat 1 | `--color-series-1` | `#283380` indigo | `#8ea5fd` pervenche |
| Candidat 2 | `--color-series-2` | `#cd6aaf` rose mauve | `#e45cbe` rose mauve |
| Candidat 3 | `--color-series-3` | `#6f3f22` brun | `#8d6c5a` brun |
| Candidat 4 | `--color-series-4` | `#7d4ad3` violet | `#8250da` violet |

Le blanc n'existe pas sur fond clair : les autres sujets y prennent la couleur du texte, presque noire.

**Méthode** : recherche par calcul sur les teintes admises par la règle de neutralité de 005 (R9), pour les
candidats comme pour le répondant : ni rouge, ni bleu roi, ni vert vif, ni orange. L'ocre, déjà admis par la 005,
revient au répondant. Daltonismes simulés par le modèle de Machado, Oliveira et Fernandes (2009), sévérité 1,
appliqué en RVB linéaire puis borné à [0, 1]. Écart minimal entre deux couleurs quelconques des sept (OKLab ×100) :

| Vision | Clair | Sombre | Seuil testé |
|---|---|---|---|
| Normale | 17,8 | 19,1 | 15 |
| Protanopie | 10,4 | 10,6 | 8 |
| Deutéranopie | 11,5 | 9,3 | 8 |
| Tritanopie | 7,8 | 8,4 | 6 |

Contraste d'au moins 3,2 sur `bg` et `surface`. La couleur est toujours doublée : par la forme, le tiret et le nom
dans les radars et la comparaison ; par le nom et, dans la colonne, le motif de trait dans la scène, où tous les
candidats sont des points ronds. Les textes gardent `fg` et `fg-muted`. Le calcul d'écart rejoint `src/lib/design-tokens.ts`, et
`tokens.test.ts` contrôle toutes les paires dans les deux thèmes.

**Alternatives écartées** : garder les séries actuelles (la première est le vert des sujets clés) ; de
nouvelles couleurs pour la section seule (un même emplacement changerait de couleur d'une vue à l'autre) ;
les couleurs de la maquette (orange et vert confondus en protanopie) ; l'orange pour le répondant (couleur
de parti selon 005 R9, principe IV) ; fond de scène toujours sombre pour
garder le blanc (rupture avec le thème clair choisi).

## R8 — Termes des pôles

**Décision** : fichier `src/lib/results/pole-terms.fr.json`, `{ [themeId]: { negative, positive } }`,
repris de l'annexe A. Un sujet absent du fichier utilise l'axe publié. Un test exige un terme pour chaque
sujet de chaque version de `public/data/versions`.

**Justification** : les versions publiées sont immuables, donc les termes ne peuvent pas être ajoutés à
`main.json` pour les anciens liens ; les axes sont identiques de la v1 à la v8 (vérifié), donc un jeu
unique suffit. Le fichier est séparé des chaînes d'interface et des composants (principe VI).

**Alternatives écartées** : `fr.json` (mélange contenu et interface) ; fichier publié et récupéré à part
comme le glossaire (requête et cas d'échec de plus pour un kilo-octet).

## R9 — Interaction sans souris

**Décision** :
- **Points** : une rangée de vrais boutons, invisibles mais placés sur les points, avec un seul arrêt de
  tabulation. Gauche et droite changent de sujet (colonne) ou de candidat (vues croisées) ; haut et bas
  changent de candidat dans la colonne ; Entrée ouvre la fiche. Au plus 18 boutons présents. Ils laissent passer
  le pointeur (`pointer-events: none`) : souris et toucher visent le point lui-même.
- **Pointeur sur le radar** : son dessin est figé et sa cible ne fait qu'environ 20 px à 320 px de large. Un clic
  active donc le point le plus proche à 12 px au plus, soit une cible de 24 px.
- **Rotation** : quatre boutons et « Recentrer », visibles dans la colonne et la vue à trois sujets.
- **Toucher** : `touch-action: pan-y` ; le glissement horizontal tourne, le vertical fait défiler la page.
- **Sujet non croisable** : `aria-disabled` et raison reliée, donc atteignable au clavier.
- **Fiche** : dialogue non modal ; le focus va sur son titre et revient au point à la fermeture.

**Justification** : FR-021. Un bouton par point donnerait jusqu'à 306 éléments au lecteur d'écran.

**Alternatives écartées** : `role="application"` ; ouverture par la liste (interdite par FR-018).

## R10 — Rendu sobre et économe

**Décision** : la boucle de rendu ne tourne que si la section est à l'écran et qu'une animation est en
cours. Densité de pixels plafonnée à 2 ; si la moyenne dépasse 33 ms par image sur 60 images, la densité
passe à 1 puis les particules sont retirées. Avec `prefers-reduced-motion`, ni particules mobiles, ni
rotation automatique, ni transition : une image par action. Sinon, le mouvement d'ambiance dure 5 secondes au plus
(WCAG 2.2.2), puis la scène s'immobilise.

**Justification** : FR-008, US4 4, SC-007, batterie des téléphones.

## R11 — Non-régression du radar

**Décision** : `RadarChart` garde son rendu. Son tableau devient un sous-composant `RadarTable`, réutilisé
par la colonne ; `radarView` accepte des emplacements de série explicites pour garder la couleur d'un
candidat. La palette change (R7), pas le dessin. Un instantané du HTML produit **avant** la modification, sur la banque fictive, sert de
référence pour FR-006 et SC-002.

**Alternatives écartées** : comparaison d'images (fragile entre machines) ; second composant de radar.

## R12 — État de la section

**Décision** : `PlaceSelection` vit dans l'état React de `ResultsApp`, comme la sélection « Comparer » et
l'avis. Il survit à l'ouverture d'une fiche ou d'une comparaison, qui sont des vues de la même page, et
repart à zéro quand le fragment change. Ni stockage, ni adresse, ni `history.state`.

**Justification** : FR-002, principe II, cas limite « Retour depuis une fiche ». Un rechargement complet
revient au défaut, ce que la spec n'interdit pas.

## R13 — Vérification des critères mesurables

| Critère | Moyen |
|---|---|
| SC-001 | test unitaire, 1 000 états générés : valeur du point = radar = fiche, puis coordonnées inverses |
| SC-002 | instantané HTML (R11) |
| SC-003, SC-004 | test avec 5 personnes, mené par le propriétaire |
| FR-011 | `tokens.test.ts` : 21 paires, deux thèmes, quatre visions |
| SC-005 | axe dans Storybook et Playwright, 320 px et bureau, deux thèmes ; parcours au clavier |
| SC-006 | trace Playwright avant et après, médiane de 5 mesures ; aucun fichier de scène demandé sans défilement |
| SC-007 | chargement en 4G simulée ; fluidité sur un vrai téléphone, car le rendu logiciel de la CI n'est pas représentatif |
| SC-008, FR-003 | requêtes relevées pendant tout le parcours (extension de `measure.spec.ts`) |
