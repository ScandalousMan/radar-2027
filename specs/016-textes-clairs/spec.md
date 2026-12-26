# Feature Specification: Textes clairs, réponse neutre et termes définis

**Feature Branch**: `016-textes-clairs`

**Created**: 2026-12-24

**Status**: Draft

**Input**: Premiers retours d'utilisateurs, transmis par le propriétaire le 2026-12-24 (résumés et anonymisés ci-dessous) : « Propose des approches de solutions, uniquement à la maille de spécification, en respectant le principe de neutralité. Si certains sujets sont moins faciles que d'autres, commencer par les plus simples. »

Décisions du propriétaire (2026-12-26) :

- **Relire tous les textes du site**, repérer les tournures habituelles des textes générés, et proposer chaque phrase entière à la validation. Résultat : [textes.md](textes.md).
- **Comparer plusieurs rendus** pour signaler un terme défini.
- **Un seul classement** par questionnaire : le classement supplémentaire proposé dans la 017 est abandonné.
- Le nombre de candidats classés par mode est affiché (FR-010).
- « Neutre » et « Sans avis » : en discussion, voir US2.

## Des retours aux spécifications

| Retour | Réponse | Spec | Difficulté |
|---|---|---|---|
| La phrase « un candidat ne peut pas obtenir… » n'est pas claire | Réécrire la règle du plafond | 016, US1 | faible |
| Termes non compris (« prestations sociales non contributives », référendum sur un texte de loi) | Second lot du glossaire | 016, US3 | faible |
| « L'impression d'être un peu de chaque candidat », environ 50 % partout | Séparer « neutre » de « sans avis », dire ce que vaut 50 % | 016, US1 et US2 | faible |
| | Montrer ce qui sépare les candidats | 017, US2 et US3 | moyenne |
| Le mode complet écarte des candidats, dont les deux premiers de la veille | Prévenir avant le choix du mode | 016, US4 | faible |
| | Fiche par candidat, y compris non classé : sujets clés, plus proches, moins proches | 017, US1 | moyenne |
| Pas de point de repère (nucléaire remplacé par quoi, pesticides réduits de moitié) | « En savoir plus » facultatif : faits, avis opposés, infographie | 018 | élevée |
| Questions qui dépendent du contexte (allègements de cotisations) | La même explication, puis reformulation si nécessaire | 018 | élevée |

Ordre proposé : 016, puis 017, puis 018. Chaque spec est livrable seule.

**Sans attendre ces specs** : une publication à blanc de la v9 avec les positions déjà relues (2026-12-24, minimum de couverture 8) fait passer le mode complet de 10 à 12 candidats classés à la médiane. Édouard Philippe et Raphaël Glucksmann, à qui il manquait une position chacun en v8, franchissent le seuil.

## Contexte

Mesures sur la v8, avec le moteur de score du site et des **répondants simulés** (1 500 par cas). Elles donnent un ordre de grandeur ; elles ne décrivent pas les visiteurs réels.

- **Une réponse neutre rapproche de tout le monde.** Elle vaut 75 % d'accord avec une position « plutôt », 50 % avec une position « tout à fait », 100 % avec une position neutre. Un répondant qui répond « neutre » à tout obtient 73 % avec son premier candidat en mode court (médiane).
- **Le libellé actuel invite à s'en servir faute d'avis.** Il réunit « Neutre / sans avis », alors que « Passer » retire la question du calcul.
- **L'effet est net.** Si 30 % des questions ne sont pas comprises, l'écart entre le premier et le dernier candidat dépend de la réponse choisie :

| Questions non comprises (30 %) | Écart premier–dernier, court | Écart premier–dernier, complet | Candidat le plus proche retrouvé en tête, court |
|---|---|---|---|
| Réponse « neutre » | 40 points | 27 points | 64 % |
| Question passée | 55 points | 40 points | 77 % |

- **Les candidats sont presque jamais « neutres »** : 4 positions sur 991 en v8. Une réponse neutre ne rapproche donc presque jamais d'un candidat neutre ; elle donne un accord moyen avec tous les autres.
- **Le glossaire couvre peu la banque publiée.** 19 des 88 énoncés de la v8 contiennent un terme défini. Plusieurs termes avaient été écartés en 009 faute de source ouverte, et marqués « à reprendre ».

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprendre le calcul en une lecture (Priority: P1)

En tant que répondant, je comprends dès le choix des sujets ce que ce choix change, et je sais sur la page de résultats ce que signifie un pourcentage.

**Why this priority**: c'est le premier retour reçu, et le texte se trouve sur le premier écran du questionnaire.

**Independent Test**: faire lire l'écran des sujets à cinq personnes qui ne connaissent pas le site, puis leur demander ce qui arrive à un candidat avec qui elles sont en désaccord sur leurs sujets clés.

**Acceptance Scenarios**:

1. **Given** l'écran de choix des sujets, **When** le répondant lit l'explication, **Then** elle dit en phrases courtes que les sujets clés comptent trois fois plus, et qu'un désaccord sur ces sujets limite le score même en cas d'accord sur le reste.
2. **Given** la page de résultats, **When** le répondant lit l'en-tête, **Then** il y trouve la même règle avec les mêmes mots, et le sens de l'échelle : 100 % pour des réponses identiques, 50 % pour autant d'accord que de désaccord, 0 % pour des réponses toutes opposées.

---

### User Story 2 - Dire « neutre » ou « sans avis » sans les confondre (Priority: P1)

En tant que répondant, je distingue une opinion au milieu de l'échelle d'une absence d'avis, pour que mes hésitations ne me rapprochent pas de tous les candidats.

**Why this priority**: c'est la correction la plus simple parmi celles qui agissent sur les scores trop serrés, et elle ne touche pas à la formule.

**Objection du propriétaire** (2026-12-26) : pour situer une personne, neutre et sans avis reviennent au même, et l'on peut déjà passer la question. C'est vrai pour la personne qui répond, pas pour le calcul : « neutre » compte (75 % ou 50 % d'accord), « passer » ne compte pas. Deux corrections sont possibles :

| Option | Effet | Limite |
|---|---|---|
| **A. Déplacer « sans avis »** vers le bouton qui passe (proposée) | Six choix, comme aujourd'hui, chacun avec un sens | Il faut expliquer « neutre » en une phrase |
| B. Un seul bouton « Neutre ou sans avis », hors calcul | Écran plus simple | En mode court, un sujet n'a que deux questions. Avec 20 % de réponses neutres, 23 % des sujets clés n'auraient plus de résultat (simulation v8), contre 0 % aujourd'hui |

Wahl-O-Mat garde aussi les deux : « neutre » compte pour moitié, « passer » sort la question du calcul.

**Independent Test**: répondre deux fois au même questionnaire, une fois en choisissant « neutre » et une fois « sans avis » sur les mêmes dix questions, puis comparer le nombre de réponses comptées.

**Acceptance Scenarios**:

1. **Given** une question, **When** elle s'affiche, **Then** le niveau du milieu ne mentionne plus « sans avis », et l'action qui passe la question le mentionne.
2. **Given** un répondant qui choisit « sans avis », **When** les résultats sont calculés, **Then** la question n'entre dans le calcul d'aucun candidat, comme une question passée aujourd'hui.
3. **Given** un lien partagé avant ce changement, **When** il est ouvert, **Then** ses scores, ses rangs et ses réponses sont identiques.
4. **Given** des questions passées qui privent un sujet clé de score, **When** le répondant termine, **Then** l'avertissement existant de l'écran de fin nomme ce sujet.

---

### User Story 3 - Comprendre les termes techniques (Priority: P1)

En tant que répondant, j'ouvre la définition d'un terme technique depuis l'énoncé.

**Why this priority**: deux énoncés non compris sont cités dans les retours, et le dispositif d'affichage existe déjà (009).

**Independent Test**: parcourir les énoncés de la version courante et vérifier que chaque terme de l'inventaire ouvre sa définition ou figure parmi les termes écartés, avec un motif.

**Acceptance Scenarios**:

1. **Given** la question sur les prestations sociales non contributives, **When** le répondant touche le terme, **Then** la définition dit ce qui distingue une prestation contributive d'une prestation non contributive et cite sa source.
2. **Given** la question sur le référendum portant sur un texte de loi, **When** le répondant touche le terme, **Then** la définition dit quels sujets la Constitution permet aujourd'hui.
3. **Given** un terme défini dans un énoncé, **When** la question s'affiche, **Then** le répondant voit qu'il peut l'ouvrir sans survol ni légende, sur téléphone comme sur ordinateur.

**Rendus comparés** (visibles sur la page de validation) :

| Rendu | Pour | Contre |
|---|---|---|
| A. Actuel : pointillé d'un pixel, couleur du texte | Discret | Peu visible sous un énoncé de 24 px ; rien ne dit que l'on peut toucher |
| **B. Pointillé épais, couleur d'accent, suivi d'un « ? »** (proposé) | Compris sans légende, ne dépend pas de la couleur | Un signe de plus dans l'énoncé |
| C. Fond surligné | Très visible | Met en avant une partie de l'énoncé, ce qui peut orienter la lecture |
| D. Mots expliqués listés sous l'énoncé | Cible large au doigt, énoncé intact | Répète le terme et allonge chaque question |

---

### User Story 4 - Choisir son mode en connaissance de cause (Priority: P2)

En tant que répondant, je sais avant de commencer que le mode complet détaille davantage mes réponses, mais peut classer moins de candidats.

**Why this priority**: la surprise vient de l'absence d'annonce ; la correction de fond est en 017.

**Independent Test**: comparer les nombres affichés sur l'écran du mode à ceux du rapport de couverture de la version courante.

**Acceptance Scenarios**:

1. **Given** l'écran du mode, **When** il s'affiche, **Then** chaque mode indique le nombre de candidats classés pour une personne qui répond à tout, et la raison de l'écart : tous les candidats n'ont pas de position publique connue sur chaque question.
2. **Given** une nouvelle version des données, **When** elle est publiée, **Then** ces nombres suivent la version sans réécriture du texte.

---

### User Story 5 - Lire un site écrit par une personne (Priority: P1)

En tant que visiteur, je comprends chaque phrase du site à la première lecture et elle ne me semble pas produite par une machine.

**Why this priority**: une phrase obscure ou artificielle fait douter du sérieux des données.

**Independent Test**: faire lire l'accueil, le questionnaire et les résultats à cinq personnes ; elles entourent les phrases relues deux fois.

**Acceptance Scenarios**:

1. **Given** les textes proposés, **When** le propriétaire les relit, **Then** il voit pour chacun la phrase entière, actuelle et proposée, et peut l'accepter, garder l'actuelle ou écrire la sienne.
2. **Given** un texte accepté, **When** il est appliqué, **Then** son sens, ses nombres et ses variables sont inchangés, sauf changement décrit dans la proposition.
3. **Given** un nouveau texte, **When** il est ajouté au site, **Then** il suit la grille de FR-013.

### Edge Cases

- **Mode court et questions passées** : chaque thème y a deux questions, le minimum pour un score. Passer une question peut donc rendre un sujet non calculable. L'aide le dit sans décourager de passer.
- **Répondant qui passe presque tout** : les règles actuelles s'appliquent (aucun candidat classé, invitation à répondre davantage).
- **Questionnaire commencé avant le changement** : les réponses « neutre / sans avis » restent des réponses neutres ; aucune n'est convertie.
- **Terme sans source institutionnelle** : il reste écarté avec son motif, et la question est transmise à la 018.
- **Texte repris dans un test ou une image de partage** : il change partout en même temps.
- **Même nombre de candidats classés dans les deux modes** : l'écran n'annonce pas de différence.

## Requirements *(mandatory)*

### Functional Requirements

#### Explication du calcul

- **FR-001**: L'explication du choix des sujets DOIT être réécrite en deux phrases au plus, sans la tournure « ne peut pas obtenir un score global supérieur à ». Le texte proposé est dans [textes.md](textes.md) (`questionnaire.themes.explain`).
- **FR-002**: La page de résultats DOIT expliquer la même règle avec le même vocabulaire et donner le sens de 0, 50 et 100 %. Phrase proposée : « 100 % : vous répondez comme lui à toutes les questions. 50 % : vous êtes autant en désaccord qu'en accord. »
- **FR-003**: Ces textes DOIVENT rester exacts au regard de la page Méthodologie, qui garde la formule complète.

#### Réponse neutre et absence d'avis

- **FR-004** *(option A, à confirmer)*: Le niveau du milieu DOIT s'intituler « Neutre » et l'action qui passe la question « Sans avis, passer la question ». Ce point remplace les libellés de 004 FR-012 ; l'échelle garde cinq niveaux.
- **FR-005**: L'aide DOIT dire, à la première question, qu'une réponse neutre compte comme une position au milieu de l'échelle et que « sans avis » retire la question du calcul pour tous les candidats.
- **FR-006**: Les valeurs des réponses, la formule de score, le format des liens et la reprise d'un questionnaire NE DOIVENT PAS changer.

#### Glossaire, second lot

- **FR-007**: L'agent DOIT dresser l'inventaire des termes techniques des énoncés de la version courante. Chaque terme est défini, ou écarté avec un motif.
- **FR-008**: Le lot DOIT traiter au moins : prestations sociales non contributives, référendum sur un texte de loi, cotisations sociales et leurs allègements, prélèvements obligatoires, impôts de production, bénéfices exceptionnels, retraite par capitalisation, revenu national brut, EPR2, petits réacteurs modulaires, marché européen de l'électricité, commandement intégré de l'OTAN, métiers en tension, réductions automatiques de peine, concession autoroutière, agences et opérateurs de l'État.
- **FR-009**: Chaque définition DOIT respecter les règles de 009 (FR-013 à FR-015) : factuelle, 280 caractères au plus, source institutionnelle ouverte et vérifiée, relecture avant publication. Une définition NE DOIT PAS dire si une mesure est ambitieuse, coûteuse ou efficace.

- **FR-009a**: Un terme défini DOIT être signalé par le rendu retenu (B proposé), de la même façon partout. Le repère NE DOIT PAS dépendre de la seule couleur, et le terme DOIT garder ses comportements actuels (toucher, clavier, survol, lecteur d'écran).
- **FR-009b**: Les définitions existantes difficiles à lire DOIVENT être réécrites (dix proposées dans [textes.md](textes.md)). Chacune DOIT être comparée à sa source avant publication.

#### Relecture des textes

- **FR-012**: Seuls les textes acceptés par le propriétaire DOIVENT être appliqués.
- **FR-013**: Tout texte du site DOIT éviter ces tournures :

| Tournure | Exemple sur le site | À la place |
|---|---|---|
| Négation qui rassure | « Ce n'est pas un jugement : la même règle s'applique à tous. » | Dire la règle |
| Deux-points qui expliquent | « L'aire dépend de l'ordre des thèmes : seules les valeurs se comparent. » | Deux phrases |
| Propositions enchaînées par des points-virgules | Aide de la première question | Une idée par phrase |
| Formule qui sonne bien | « Le bord, c'est vous : l'accord complet. » | Dire ce que l'on voit |
| Série de trois, triple « ni » | Page Confidentialité | Garder l'utile, varier la construction |
| Personne n'agit | « n'ont pas pu être chargées » | Nommer qui agit |
| Mot abstrait ou interne | exploitable, calculable, couverture, plafond, bande | Mot courant |

- **FR-014**: Une même notion DOIT porter un seul nom. Proposition : « accord » pour tous les pourcentages, à la place de score, proximité, alignement et affinité ; « sujet » à la place de « thème ».
- **FR-015**: Une vérification automatique DOIT signaler, sans bloquer, les mots écartés par FR-014 dans les textes d'interface.
- **FR-016**: Les textes d'Exemplarité DOIVENT être figés avant l'envoi du dossier à l'avocat. Les textes de confidentialité DOIVENT garder toutes les informations actuelles.

#### Choix du mode

- **FR-010**: L'écran du mode DOIT afficher, pour chaque mode, le nombre médian de candidats classés pour une personne qui répond à tout, calculé sur la version courante.
- **FR-011**: Le texte NE DOIT nommer aucun candidat, ni présenter un mode comme meilleur que l'autre.

### Key Entities

- **Terme défini** : inchangé (009).
- **Nombre de candidats classables par mode** : valeur dérivée de la version publiée, déjà calculée par son rapport de couverture.

## Conformité aux principes

| Principe | Vérification |
|---|---|
| I. Neutralité | Mêmes textes et mêmes règles pour tous les candidats ; définitions sourcées, sans jugement ; aucune position modifiée |
| II. Vie privée | Aucune donnée nouvelle collectée ou transmise |
| III. Cœur métier | Formule, sélection et liens inchangés |
| IV, VI. Design system et i18n | Composants existants ; textes dans les fichiers de messages |
| V. Tests | Parcours existants à adapter aux nouveaux libellés |
| VII. Simplicité | Aucun service, aucun nouvel écran |

## Success Criteria *(mandatory)*

- **SC-001**: Au moins 4 personnes sur 5 expliquent correctement l'effet des sujets clés après une seule lecture.
- **SC-002**: Au moins 4 personnes sur 5, face à une question qu'elles ne comprennent pas, choisissent « Sans avis » plutôt que « Neutre ».
- **SC-003**: 100 % des termes de l'inventaire sont définis ou écartés avec un motif ; les deux termes cités par les utilisateurs sont définis.
- **SC-004**: 100 % des liens de test des versions publiées donnent les mêmes scores et les mêmes rangs qu'avant.
- **SC-006**: Sur un énoncé avec un terme défini, au moins 4 personnes sur 5 disent, sans aide, que l'on peut l'ouvrir.
- **SC-007**: 100 % des textes de [textes.md](textes.md) ont une décision du propriétaire avant leur application.
- **SC-005**: Les nombres affichés sur l'écran du mode sont égaux à ceux du rapport de couverture de la version.

## Assumptions

- Le glossaire se publie sans nouvelle version des données et s'applique aux versions déjà publiées (009 FR-021).
- Les définitions entrent dans une pull request de données, distincte de celle des textes.
- L'effet de FR-004 sur de vrais répondants n'est pas mesurable par le site : les réponses ne sont jamais envoyées. Il se vérifie par le test avec cinq personnes.

## Décisions attendues du propriétaire

À donner sur la page de validation ou dans la conversation :

1. **Textes** : accepter, garder ou réécrire chaque proposition.
2. **Neutre et sans avis** : option A (proposée) ou B.
3. **Rendu des termes définis** : B proposé.
4. **Vocabulaire** : « accord » et « sujet » proposés.
