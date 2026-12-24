# Feature Specification: Repères factuels et questions dépendantes du contexte

**Feature Branch**: `018-reperes-questions`

**Created**: 2026-12-24

**Status**: Draft

**Input**: Premiers retours d'utilisateurs (2026-12-24, tableau complet dans la [016](../016-textes-clairs/spec.md)) : certaines questions sont difficiles sans point de comparaison (le nucléaire laisse-t-il place aux renouvelables ou aux énergies fossiles ? réduire les pesticides de moitié est-il ambitieux ?) ; d'autres ne se tranchent pas par principe (les allègements de cotisations dépendent de la situation économique).

## Pourquoi c'est le sujet le plus difficile

Une information ajoutée à une question peut orienter la réponse. Le choix du chiffre, de l'année de départ ou de la comparaison n'est pas neutre, même quand chaque fait est exact. Chaque repère touche donc le principe I. Il demande aussi un travail de source et de relecture sur 88 questions.

Un repère peut enfin changer le sens de l'énoncé. Si une note disait que le nucléaire est remplacé par les renouvelables, les positions des candidats, relevées sur l'énoncé seul, ne répondraient plus à la même question.

## Solutions comparées

| Solution | Apport | Risque pour la neutralité | Choix |
|---|---|---|---|
| **A. Repère factuel** : situation actuelle, sens de la mesure, ce que l'énoncé ne précise pas | Répond aux deux retours | Maîtrisable par une grille et une double relecture | **Proposée** |
| **B. Reformuler l'énoncé** | Règle le fond quand l'énoncé est ambigu | Positions à relire ; la couverture peut baisser | **Proposée**, en second recours |
| C. Arguments pour et contre | Aide à se décider | Élevé : choix, force et longueur des arguments | Écartée |
| D. Réponse « ça dépend » | Exprime la nuance | Aucune valeur comparable à celle d'un candidat | Écartée ; « Sans avis » (016) joue ce rôle |
| E. Dire si une mesure est ambitieuse | Répond à la question posée | C'est un jugement | Écartée ; le repère donne de quoi en juger |

## Vocabulaire

- **Repère** : note courte rattachée à une question, faite de trois rubriques au plus.
  - **Aujourd'hui** : règle en vigueur ou donnée récente, datée et sourcée.
  - **La mesure** : ce que l'énoncé changerait par rapport à aujourd'hui.
  - **Non précisé** : ce que l'énoncé laisse ouvert.
- **Tri** : classement de chaque question publiée en « claire », « terme à définir » (016), « repère » ou « à reformuler ».

## Exemples de tri sur les questions citées

Ces exemples montrent la forme attendue. Aucun chiffre n'est donné ici : chacun devra venir d'une source vérifiée.

| Question (identifiant) | Aujourd'hui | Non précisé | Tri proposé |
|---|---|---|---|
| Réduire la part du nucléaire (`energie-reduire-part-nucleaire`) | Part de chaque énergie dans la production d'électricité | L'énergie qui remplacerait le nucléaire, et le rythme | Repère |
| Réduire de moitié les pesticides d'ici 2030 (`agriculture-pesticides-moitie-2030`) | Évolution récente de l'usage, objectif public en vigueur | L'année de départ et l'indicateur | Repère, reformulation à étudier |
| Réduire les allègements de cotisations (`fiscalite-reduire-allegements-cotisations`) | Ce que sont ces allègements, leur montant annuel | L'ampleur, les salaires visés, l'usage des sommes, la conjoncture | Repère |
| Champ du référendum (`democratie-champ-referendum-inchange`) | Sujets permis par la Constitution | Les sujets qui seraient ajoutés | Terme à définir, reformulation à étudier : l'énoncé est long et combine deux idées |
| Prestations non contributives (`immigration-prestations-duree-residence`) | Conditions de résidence actuelles, qui varient selon la prestation | Les prestations concernées | Terme à définir et repère |

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Répondre avec un point de comparaison (Priority: P1)

En tant que répondant, j'ouvre un repère depuis la question pour connaître la situation actuelle et ce que l'énoncé laisse ouvert, puis je réponds.

**Why this priority**: c'est le besoin exprimé ; un lot pilote suffit pour l'évaluer.

**Independent Test**: sur le lot pilote, faire répondre cinq personnes d'opinions différentes avec les repères, puis leur demander si une note cherchait à les influencer.

**Acceptance Scenarios**:

1. **Given** une question avec repère, **When** elle s'affiche, **Then** le repère est fermé et signalé par la même commande, au même endroit, pour toutes les questions.
2. **Given** le repère ouvert, **When** le répondant le lit, **Then** chaque fait porte sa date et sa source, et aucun candidat ni parti n'est nommé.
3. **Given** un énoncé qui laisse un point ouvert, **When** le repère l'indique, **Then** il invite à répondre sur le principe énoncé, ou à choisir « Sans avis » si la réponse dépend de ce point.
4. **Given** un répondant qui n'ouvre aucun repère, **When** il répond, **Then** son parcours compte le même nombre d'étapes qu'aujourd'hui.

---

### User Story 2 - Contrôler la neutralité d'un repère avant publication (Priority: P1)

En tant que propriétaire, je dispose d'une grille et d'une relecture indépendante qui écartent un repère orienté.

**Why this priority**: sans ce contrôle, la fonctionnalité ne doit pas être publiée.

**Independent Test**: soumettre à la relecture trois repères volontairement orientés (chiffre isolé, année de départ favorable, mot connoté) et vérifier qu'ils sont refusés.

**Acceptance Scenarios**:

1. **Given** un repère sans source, sans date ou non relu, **When** la vérification des données s'exécute, **Then** elle échoue et nomme la question.
2. **Given** deux sources sérieuses qui donnent des chiffres différents, **When** le repère est rédigé, **Then** il donne les deux ou n'en donne aucun.
3. **Given** un repère dont une donnée a plus de douze mois, **When** la vérification s'exécute, **Then** elle signale qu'il faut le revoir.

---

### User Story 3 - Reformuler les questions qu'un repère ne suffit pas à éclairer (Priority: P2)

En tant que propriétaire, je remplace un énoncé ambigu sans attribuer à un candidat une position qu'il n'a pas prise.

**Why this priority**: la reformulation règle mieux le fond, mais coûte une nouvelle relecture des positions.

**Independent Test**: reformuler une question du lot pilote et vérifier que chaque position reprise a été relue sur le nouvel énoncé.

**Acceptance Scenarios**:

1. **Given** une question « à reformuler », **When** le nouvel énoncé est créé, **Then** c'est une nouvelle question, et l'ancienne reste inchangée dans les versions publiées.
2. **Given** une position sourcée sur l'ancien énoncé, **When** sa source ne répond pas au nouvel énoncé, **Then** elle devient inconnue pour la nouvelle question.
3. **Given** une reformulation qui ferait baisser le nombre de candidats classés, **When** elle est proposée, **Then** l'effet est chiffré avant la décision du propriétaire.

### Edge Cases

- **Aucune donnée institutionnelle récente** : la rubrique « Aujourd'hui » est omise ; le repère peut se limiter à « Non précisé ».
- **La loi change** : le repère est mis à jour. Si la mesure est déjà en vigueur, la question elle-même est réexaminée.
- **Repères présents sur une partie des questions seulement** : la liste des questions traitées suit le tri, jamais l'orientation politique de l'énoncé.
- **Ancien lien** : il affiche les repères actuels, avec leur date ; ses scores ne changent pas.
- **Terme défini et repère sur la même question** : le terme reste dans le glossaire ; le repère ne le redéfinit pas.

## Requirements *(mandatory)*

### Functional Requirements

#### Tri et lot pilote

- **FR-001**: L'agent DOIT trier toutes les questions de la version courante, avec un motif par question, avant de rédiger un repère.
- **FR-002**: Le lot pilote DOIT compter 12 à 15 questions : les cinq du tableau ci-dessus, puis celles dont l'énoncé contient un seuil chiffré ou une comparaison (« davantage », « réduire », « maintenu »). Il DOIT comprendre des énoncés des deux polarités.
- **FR-003**: L'extension aux autres questions DOIT attendre le bilan du lot pilote (SC-001 à SC-003).

#### Contenu d'un repère

- **FR-004**: Un repère DOIT compter 400 caractères au plus, répartis dans les trois rubriques ; une rubrique sans contenu utile est omise.
- **FR-005**: Chaque fait DOIT citer une source institutionnelle (liste de la 009), avec sa date.
- **FR-006**: Un repère NE DOIT contenir ni argument, ni prévision contestée, ni qualificatif d'ampleur (« ambitieux », « modeste », « massif »), ni nom de candidat ou de parti.
- **FR-007**: Un repère NE DOIT ajouter à l'énoncé aucune condition absente. Ce qui est ouvert est signalé comme ouvert, jamais complété.
- **FR-008**: Un chiffre d'évolution DOIT indiquer son année de départ et la raison de ce choix dans le dossier de relecture.

#### Contrôle

- **FR-009**: Une grille propre aux repères DOIT être publiée sur la page Méthodologie, à côté de celle des questions.
- **FR-010**: Chaque repère DOIT être relu par une personne différente de son auteur. Pour le lot pilote, une seconde relecture DOIT chercher comment un partisan, puis un opposant de la mesure, le contesteraient.
- **FR-011**: La vérification des données DOIT refuser un repère non relu, sans source, trop long ou rattaché à une question inconnue.
- **FR-012**: Chaque repère DOIT proposer le signalement d'une erreur, comme les positions.

#### Affichage

- **FR-013**: Le repère DOIT être fermé par défaut, s'ouvrir d'un geste, être utilisable au clavier et rester lisible à 320 px sans masquer durablement les réponses.
- **FR-014**: Les repères NE DOIVENT avoir aucun effet sur la sélection, le score, les rangs ou le lien. Leur ouverture NE DOIT PAS être mesurée.

#### Reformulation

- **FR-015**: Une question DOIT être reformulée seulement si un repère ne lève pas l'ambiguïté. Le nouvel énoncé suit la grille de neutralité existante.
- **FR-016**: Une position NE DOIT être reprise sur le nouvel énoncé qu'après relecture de sa source au regard de ce nouvel énoncé.

### Key Entities

- **Repère** : question, rubriques, sources datées, auteur, relecteurs, date de vérification, état de relecture.
- **Résultat du tri** : question, classe, motif.

## Conformité aux principes

| Principe | Vérification |
|---|---|
| I. Neutralité | Faits datés et sourcés, grille publique, double relecture, aucune position transférée sans relecture |
| II. Vie privée | Ouverture d'un repère jamais mesurée |
| III. Cœur métier | Score, sélection et liens indépendants des repères |
| IV, VI. Design system et i18n | Un composant unique ; contenus séparés des textes d'interface |
| V. Tests | Vérification des données bloquante ; parcours avec repère ouvert et fermé |
| VII. Simplicité | Contenu statique ; poids à contrôler au plan |

## Success Criteria *(mandatory)*

- **SC-001**: Sur le lot pilote, au moins 4 personnes sur 5 disent avoir assez d'éléments pour répondre ou pour choisir « Sans avis » volontairement.
- **SC-002**: Aucun repère du lot pilote n'est jugé orienté par deux testeurs ou plus. Le groupe réunit au moins cinq personnes, dont des partisans et des opposants des mesures testées.
- **SC-003**: Le temps médian de réponse au mode court augmente d'une minute au plus.
- **SC-004**: 100 % des faits publiés ont une source institutionnelle ouverte et vérifiée, et une date.
- **SC-005**: 0 position n'est reprise sur un énoncé reformulé sans relecture consignée.
- **SC-006**: 100 % des liens existants gardent leurs scores et leurs rangs.

## Assumptions

- La 016 est livrée avant : « Sans avis » et le second lot du glossaire règlent une partie des cas.
- Les repères suivent le même chemin que le glossaire : pull request de données distincte du code, publication sans nouvelle version. Une reformulation, elle, demande une nouvelle version.
- Le site ne mesure pas les réponses ; les critères se vérifient avec des testeurs recrutés par le propriétaire.

## Décisions attendues du propriétaire

1. **Arguments pour et contre** : écartés dans cette proposition. Les ajouter demanderait une spec distincte et un relecteur extérieur.
2. **Seconde relecture** (FR-010) : l'agent peut la préparer, mais un relecteur humain extérieur serait plus sûr pour le lot pilote.
