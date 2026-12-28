# Feature Specification: « En savoir plus » sur une question

**Feature Branch**: `018-reperes-questions`

**Created**: 2026-12-24 (révisée le 2026-12-26)

**Status**: Validée par le propriétaire le 2026-12-27

**Input**: Premiers retours d'utilisateurs (tableau complet dans la [016](../016-textes-clairs/spec.md)) : des questions sont difficiles sans point de comparaison (le nucléaire laisse-t-il place aux renouvelables ou aux énergies fossiles ? réduire les pesticides de moitié est-il ambitieux ?) ; d'autres dépendent du contexte (allègements de cotisations).

Décisions du propriétaire (2026-12-26) :

- **Dire ce que veulent les partisans et les opposants** de chaque mesure. La première version de cette spec l'écartait ; elle l'inclut désormais, avec des règles de neutralité.
- **L'explication s'ouvre à la demande**, jamais au moment où la question s'affiche.
- **Une infographie quand elle aide**, selon un modèle commun.
- **S'inspirer d'autres sites** pour la méthode, sans tenir leurs affirmations pour vraies, et sans jamais reprendre un chiffre de sondage.
- **Une modale**, et non un texte qui apparaît dans la page (2026-12-27).
- **Un déclencheur qui suit le design system** : le bouton à contour de la première maquette est écarté (2026-12-27).
- **Une vraie infographie**, avec des illustrations et un mécanisme, et non un simple graphique en barres. Le style de la maquette est validé (2026-12-27), voir le [modèle](blueprint-infographies.md).
- **Reformulations** : la 171 est acceptée. Les 172 et 173 sont refusées, leurs énoncés actuels restent.
- La seconde relecture du lot pilote est faite par une personne extérieure.

## Documents joints

- [tri-questions.md](tri-questions.md) : tri des 88 questions, avec les deux avis en une phrase, à sourcer.
- [blueprint-infographies.md](blueprint-infographies.md) : modèle et méthode des infographies.
- [sites-etudies.md](sites-etudies.md) : ce que font les sites comparables.
- [Prompt ChatGPT](../../docs/chatgpt-reperes-questions.md) : recherche de sources pour le lot pilote.
- [Organisation du travail](../../docs/organisation-016-018.md) : lots parallèles, sous-agents, modèles.

## Le risque à maîtriser

Une information placée près d'une question peut orienter la réponse. Le choix du chiffre, de l'année de départ ou d'un argument n'est pas neutre, même quand chaque fait est exact. Une explication peut aussi changer le sens de l'énoncé : si elle disait que les renouvelables remplacent le nucléaire, les positions des candidats, relevées sur l'énoncé seul, ne répondraient plus à la même question.

## Ce que montrent les autres sites

| Site | À reprendre | À éviter |
|---|---|---|
| Votons 2027 | Un bouton « i » qui ouvre une soixantaine de mots, sans quitter la question | Explication sans source ni avis séparés sur la carte vue |
| Polradar | Sources repliées sous chaque élément, avec page et dates ; unité et périmètre dits | Densité très forte |
| CNDP (fiches EPR2) | Distinguer ce qui fait consensus de ce qui est débattu | Longueur |
| La Loupe Politique | « Ce que ça dit, ce que ça ne dit pas » ; détails repliés | Indicateurs de dynamique |
| StemWijzer | Arguments pour et contre par proposition | Outil non essayé, brochure seulement |
| 2027presidentielle | Aucun sujet expliqué | Classement de popularité |

## Tri des 88 questions

Le tri du 2026-12-26 donne 60 questions où une explication aide, 18 où il manque surtout une définition, 6 claires et 4 à reformuler. Depuis, la question sur le champ du référendum a été reformulée (2026-12-28) et rejoint les 60 premières. Pour 74 questions, une infographie peut aider : règle actuelle et règle proposée (24), répartition (15), évolution (11), comparaison (9), étapes (9), échelle (6).

**Une question publiée est dépassée** : « Les réductions automatiques de peine doivent être supprimées ». La loi n° 2021-1729 du 22 décembre 2021 a supprimé les crédits automatiques de réduction de peine pour les personnes écrouées depuis le 1er janvier 2023 ([ministère de la Justice](https://www.justice.gouv.fr/actualites/espace-presse/projet-loi-deric-dupond-moretti-definitivement-adopte), [code de procédure pénale, art. 721 et suivants](https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006167533)). L'énoncé présuppose donc une règle qui ne vaut plus que pour les personnes écrouées avant cette date, ce que la grille de neutralité interdit. Le propriétaire a décidé de la retirer (2026-12-27). Elle quittera la banque avec la v9, publiée après la 016 et la 017 ; d'ici là, elle reste en ligne. Les positions relevées et les anciens liens sont gardés.

## Expérience

Sous l'énoncé, un lien « En savoir plus sur cette question » a le même style que tous les liens du site : couleur d'accent, souligné, sans cadre. Il ouvre une **modale**, la même sur téléphone et sur ordinateur. La question ne bouge pas derrière.

La modale contient, dans cet ordre :

1. l'énoncé de la question et un bouton pour fermer ;
2. l'infographie, ou une à deux phrases sur la situation actuelle quand l'image n'apporte rien ;
3. « Pourquoi répondre « pas d'accord » » et « Pourquoi répondre « d'accord » », deux blocs identiques, dans l'ordre des boutons de réponse ;
4. « Ce que la question ne précise pas » ;
5. « Voir les sources », replié : source de chaque élément, date de vérification, faits débattus, signalement d'une erreur ;
6. un bouton « Revenir à la question ».

Hors infographie et sources, l'explication compte 80 mots au plus. On ne répond pas dans la modale. La même modale s'ouvre depuis le détail des résultats.

La maquette du 2026-12-27 montre trois questions avec des chiffres vérifiés : nucléaire, prestations non contributives, allègements de cotisations.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprendre l'enjeu avant de répondre (Priority: P1)

En tant que répondant, j'ouvre l'explication d'une question pour connaître la situation actuelle, ce que cherchent les deux camps et ce que l'énoncé laisse ouvert, puis je réponds.

**Why this priority**: c'est le besoin exprimé par les utilisateurs et par le propriétaire.

**Independent Test**: sur le lot pilote, faire répondre cinq personnes d'opinions différentes, puis leur demander d'expliquer chaque avis opposé au leur.

**Acceptance Scenarios**:

1. **Given** une question avec explication, **When** elle s'affiche, **Then** seul le lien « En savoir plus sur cette question » est visible, au même endroit pour toutes les questions.
2. **Given** l'explication ouverte, **When** le répondant la lit, **Then** les deux avis ont le même style et une longueur comparable, et chacun pourrait être signé par ceux qui le défendent.
3. **Given** un point que l'énoncé laisse ouvert, **When** la réponse en dépend, **Then** le texte rappelle que l'on peut passer la question.
4. **Given** un répondant qui n'ouvre rien, **When** il répond, **Then** son parcours est le même qu'aujourd'hui.
5. **Given** la modale ouverte, **When** le répondant la ferme avec le bouton, la croix, la touche Échap ou un appui à l'extérieur, **Then** il retrouve la question à la même place, sa réponse en cours est gardée et le focus revient sur le lien.

---

### User Story 2 - Comprendre par l'image (Priority: P2)

En tant que répondant, je vois une infographie simple quand elle explique mieux qu'un paragraphe.

**Why this priority**: elle fait gagner du temps, mais un texte correct suffit pour livrer l'US1.

**Independent Test**: montrer cinq infographies pendant dix secondes chacune et demander ce qu'elles disent.

**Acceptance Scenarios**:

1. **Given** une infographie, **When** elle s'affiche, **Then** elle porte un titre descriptif, l'unité, le périmètre, l'année et la source, et se lit à 320 px en thèmes clair et sombre.
2. **Given** un lecteur d'écran, **When** il atteint l'infographie, **Then** il lit la même information en texte ou en tableau.
3. **Given** une question qu'un texte court explique, **When** elle est préparée, **Then** aucune infographie n'est ajoutée pour décorer.

---

### User Story 3 - Contrôler la neutralité avant publication (Priority: P1)

En tant que propriétaire, je dispose d'une grille et de deux relectures qui écartent une explication orientée.

**Why this priority**: sans ce contrôle, rien ne doit être publié.

**Independent Test**: soumettre trois explications volontairement orientées (chiffre isolé, année de départ favorable, avis affaibli) et vérifier qu'elles sont refusées.

**Acceptance Scenarios**:

1. **Given** une explication sans source, sans date ou non relue, **When** la vérification des données s'exécute, **Then** elle échoue et nomme la question.
2. **Given** deux sources sérieuses qui se contredisent, **When** l'explication est rédigée, **Then** elle donne les deux ou n'en donne aucune.
3. **Given** une donnée de plus de douze mois, **When** la vérification s'exécute, **Then** elle demande une nouvelle vérification.

---

### User Story 4 - Reformuler les questions qui restent ambiguës (Priority: P2)

En tant que propriétaire, je remplace un énoncé ambigu sans attribuer à un candidat une position qu'il n'a pas prise.

**Why this priority**: elle règle mieux le fond, mais demande de relire des positions.

**Independent Test**: reformuler une question du lot pilote et vérifier que chaque position reprise a été relue sur le nouvel énoncé.

**Acceptance Scenarios**:

1. **Given** une question à reformuler, **When** le nouvel énoncé est créé, **Then** c'est une nouvelle question, et l'ancienne reste inchangée dans les versions publiées.
2. **Given** une position dont la source ne répond pas au nouvel énoncé, **When** elle est relue, **Then** elle devient inconnue pour la nouvelle question.
3. **Given** une reformulation qui ferait baisser le nombre de candidats classés, **When** elle est proposée, **Then** l'effet est chiffré avant la décision.

### Edge Cases

- **Plus de deux avis** : le bloc décrit ce qui réunit les personnes qui choisiraient cette réponse. Une position intermédiaire figure dans les détails.
- **Un avis peu défendu publiquement** : il est décrit quand même. S'il est introuvable, la question ne respecte plus la grille de neutralité et doit être réexaminée.
- **Énoncé négatif** (« doit être supprimé ») : les titres disent « d'accord » et « pas d'accord », jamais « pour » et « contre », qui prêteraient à confusion.
- **Aucune donnée officielle récente** : la rubrique est omise.
- **La loi change** : l'explication est mise à jour. Si la mesure est déjà en vigueur, la question est réexaminée.
- **Ancien lien** : il affiche l'explication actuelle et sa date ; ses scores ne changent pas.
- **Terme défini dans l'énoncé** : la définition reste dans le glossaire ; l'explication ne la répète pas.

## Requirements *(mandatory)*

### Functional Requirements

#### Affichage

- **FR-001**: L'explication DOIT être fermée par défaut et s'ouvrir dans une modale, d'un geste. Aucun message NE DOIT inciter à l'ouvrir. Aucun contenu NE DOIT apparaître dans la page de la question ou déplacer les réponses.
- **FR-001a**: Le déclencheur DOIT avoir le style des liens du site, sans cadre ni fond, avec une zone tactile de 44 px.
- **FR-002**: La modale DOIT suivre l'ordre décrit plus haut, reprendre l'apparence et le comportement de la boîte de dialogue existante, garder le bouton de fermeture visible pendant le défilement, être utilisable au clavier et rester lisible à 320 px.
- **FR-003**: Les deux avis DOIVENT suivre l'ordre des boutons de réponse, avec le même titre, le même style et la même place. Aucune couleur NE DOIT évoquer le bien, le mal ou un parti.
- **FR-004**: L'explication NE DOIT avoir aucun effet sur la sélection, le score, les rangs ou le lien. Son ouverture NE DOIT PAS être mesurée.

#### Contenu

- **FR-005**: Chaque fait DOIT citer une source primaire ou institutionnelle ouverte, avec sa date, son unité et son périmètre.
- **FR-006**: Chaque avis DOIT dire ce que cherchent les personnes qui choisiraient cette réponse, en 25 mots au plus. Le rapport de longueur entre les deux DOIT rester entre 0,7 et 1,4.
- **FR-007**: Un avis DOIT être présenté comme un but ou une crainte, jamais comme un fait établi. S'il s'appuie sur un fait, ce fait suit FR-005.
- **FR-008**: Aucun candidat, parti, sondage ou qualificatif d'ampleur (« ambitieux », « massif ») NE DOIT figurer dans l'explication.
- **FR-009**: L'explication NE DOIT ajouter aucune condition à l'énoncé. Un point ouvert est signalé, jamais complété.
- **FR-010**: Chaque avis DOIT s'appuyer sur au moins deux documents, dont un écrit par des personnes qui le défendent. Les débats parlementaires, les avis d'institutions consultatives et les contributions à des enquêtes publiques passent avant la presse.
- **FR-011**: Un agrégateur ou un site comparable NE DOIT jamais être une source. Il PEUT servir de piste, comme pour les positions (009).
- **FR-012**: Un chiffre d'évolution DOIT commencer à la première année de la série disponible, ou à une année fixée par la loi en cause. Une comparaison entre pays DOIT utiliser la même liste de pays dans toutes les questions.

#### Infographies

- **FR-013**: Une infographie DOIT raconter un mécanisme, un parcours ou une comparaison avec des illustrations, selon le [modèle](blueprint-infographies.md). Un graphique seul (barres, courbe) ne suffit pas. Elle est dessinée par le site à partir de données vérifiées, jamais produite comme une image par une IA.
- **FR-014**: Elle DOIT être omise quand une phrase suffit.

#### Contrôle

- **FR-015**: Une grille propre aux explications DOIT être publiée sur la page Méthodologie.
- **FR-016**: Chaque explication DOIT être relue par une personne différente de son auteur, puis par une relecture qui se met à la place d'un partisan et d'un opposant. Pour le lot pilote, une personne extérieure au projet fait une relecture de plus.
- **FR-017**: La vérification des données DOIT refuser une explication non relue, sans source, trop longue, déséquilibrée (FR-006) ou rattachée à une question inconnue.
- **FR-018**: Le lot pilote DOIT compter les 13 questions de priorité 1 du tri, hors question retirée par la v9. L'extension attend le bilan de SC-001 à SC-004.

#### Reformulation

- **FR-019**: Une question DOIT être reformulée seulement si l'explication ne lève pas l'ambiguïté, selon la grille existante.
- **FR-020**: Une position NE DOIT être reprise sur le nouvel énoncé qu'après relecture de sa source.

### Key Entities

- **Explication** : question, situation actuelle, avis « pas d'accord », avis « d'accord », points ouverts, faits admis, points débattus, sources, auteur, relecteurs, date de vérification, état.
- **Infographie** : modèle, titre, données, unité, périmètre, période, source, équivalent texte.
- **Résultat du tri** : question, classe, motif, modèle d'infographie, priorité.

## Conformité aux principes

| Principe | Vérification |
|---|---|
| I. Neutralité | Avis symétriques et sourcés, grille publique, trois relectures pour le pilote |
| II. Vie privée | Ouverture jamais mesurée ; aucun contenu chargé depuis un autre site |
| III. Cœur métier | Score, sélection et liens indépendants |
| IV, VI. Design system et i18n | Un composant d'explication, une bibliothèque d'illustrations et six modèles d'infographie dans Storybook ; contenus séparés des textes d'interface |
| V. Tests | Vérification des données bloquante ; parcours ouvert et fermé |
| VII. Simplicité | Contenu statique, chargé à l'ouverture pour ne pas alourdir le questionnaire |

## Success Criteria *(mandatory)*

- **SC-001**: Au moins 4 personnes sur 5 disent avoir assez d'éléments pour répondre ou passer volontairement.
- **SC-002**: Au moins 4 personnes sur 5 reformulent correctement l'avis opposé au leur.
- **SC-003**: Aucune explication du pilote n'est jugée orientée par deux testeurs ou plus, dans un groupe d'au moins cinq personnes comprenant des partisans et des opposants.
- **SC-004**: Pour une personne qui n'ouvre rien, le temps de réponse ne change pas. Une explication, sources repliées, se lit en moins de 30 secondes.
- **SC-005**: 100 % des faits publiés ont une source ouverte, vérifiée et datée.
- **SC-006**: 0 position n'est reprise sur un énoncé reformulé sans relecture consignée.
- **SC-007**: 100 % des liens existants gardent leurs scores et leurs rangs.

## Assumptions

- La 016, la 017 et la v9 sont livrées avant. La 016 apporte le second lot du glossaire, le rendu des termes et le libellé pour passer une question.
- Les explications suivent le chemin du glossaire : pull request de données distincte, publication sans nouvelle version. Une reformulation demande une nouvelle version.
- `democratie-referendum-tous-sujets` fait partie du lot pilote. Elle paraît avec la v10 : le pilote montre donc 12 explications sur la v9, puis 13. L'ancienne question sur le champ du référendum n'a pas d'explication, car son sens est inverse.
- Les phrases « d'accord » et « pas d'accord » du tri sont des hypothèses, pas des contenus publiables.
- Le propriétaire recrute les testeurs et la personne extérieure.

## Décisions attendues du propriétaire

Aucune avant le plan. Restent à fournir les réponses de ChatGPT, utiles sans être bloquantes, puis les testeurs et la relecture extérieure du lot pilote.
