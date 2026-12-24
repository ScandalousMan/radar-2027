# Feature Specification: Textes clairs, réponse neutre et termes définis

**Feature Branch**: `016-textes-clairs`

**Created**: 2026-12-24

**Status**: Draft

**Input**: Premiers retours d'utilisateurs, transmis par le propriétaire le 2026-12-24 (résumés et anonymisés ci-dessous) : « Propose des approches de solutions, uniquement à la maille de spécification, en respectant le principe de neutralité. Si certains sujets sont moins faciles que d'autres, commencer par les plus simples. »

## Des retours aux spécifications

| Retour | Réponse | Spec | Difficulté |
|---|---|---|---|
| La phrase « un candidat ne peut pas obtenir… » n'est pas claire | Réécrire la règle du plafond | 016, US1 | faible |
| Termes non compris (« prestations sociales non contributives », référendum sur un texte de loi) | Second lot du glossaire | 016, US3 | faible |
| « L'impression d'être un peu de chaque candidat », environ 50 % partout | Séparer « neutre » de « sans avis », dire ce que vaut 50 % | 016, US1 et US2 | faible |
| | Montrer ce qui sépare les candidats | 017, US2 et US3 | moyenne |
| Le mode complet écarte des candidats, dont les deux premiers de la veille | Prévenir avant le choix du mode | 016, US4 | faible |
| | Classement sur les questions communes | 017, US1 | moyenne |
| Pas de point de repère (nucléaire remplacé par quoi, pesticides réduits de moitié) | Repères factuels par question | 018 | élevée |
| Questions qui dépendent du contexte (allègements de cotisations) | Repères, puis reformulation si nécessaire | 018 | élevée |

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

---

### User Story 4 - Choisir son mode en connaissance de cause (Priority: P2)

En tant que répondant, je sais avant de commencer que le mode complet détaille davantage mes réponses, mais peut classer moins de candidats.

**Why this priority**: la surprise vient de l'absence d'annonce ; la correction de fond est en 017.

**Independent Test**: comparer les nombres affichés sur l'écran du mode à ceux du rapport de couverture de la version courante.

**Acceptance Scenarios**:

1. **Given** l'écran du mode, **When** il s'affiche, **Then** chaque mode indique le nombre de candidats classés pour une personne qui répond à tout, et la raison de l'écart : tous les candidats n'ont pas de position publique connue sur chaque question.
2. **Given** une nouvelle version des données, **When** elle est publiée, **Then** ces nombres suivent la version sans réécriture du texte.

### Edge Cases

- **Mode court et questions passées** : chaque thème y a deux questions, le minimum pour un score. Passer une question peut donc rendre un sujet non calculable. L'aide le dit sans décourager de passer.
- **Répondant qui passe presque tout** : les règles actuelles s'appliquent (aucun candidat classé, invitation à répondre davantage).
- **Questionnaire commencé avant le changement** : les réponses « neutre / sans avis » restent des réponses neutres ; aucune n'est convertie.
- **Terme sans source institutionnelle** : il reste écarté avec son motif, et la question est transmise à la 018.
- **Même nombre de candidats classés dans les deux modes** : l'écran n'annonce pas de différence.

## Requirements *(mandatory)*

### Functional Requirements

#### Explication du calcul

- **FR-001**: L'explication du choix des sujets DOIT être réécrite en deux phrases au plus, sans la tournure « ne peut pas obtenir un score global supérieur à ». Texte proposé : « Vos sujets clés comptent trois fois plus que les autres. Si vous êtes en désaccord avec un candidat sur ces sujets, son score reste bas, même si vous êtes d'accord sur tout le reste. »
- **FR-002**: La page de résultats DOIT expliquer la même règle avec le même vocabulaire et donner le sens de 0, 50 et 100 %.
- **FR-003**: Ces textes DOIVENT rester exacts au regard de la page Méthodologie, qui garde la formule complète.

#### Réponse neutre et absence d'avis

- **FR-004**: Le niveau du milieu DOIT s'intituler « Neutre » et l'action qui passe la question « Sans avis, passer la question ». Ce point remplace les libellés de 004 FR-012 ; l'échelle garde cinq niveaux.
- **FR-005**: L'aide DOIT dire, à la première question, qu'une réponse neutre compte comme une position au milieu de l'échelle et que « sans avis » retire la question du calcul pour tous les candidats.
- **FR-006**: Les valeurs des réponses, la formule de score, le format des liens et la reprise d'un questionnaire NE DOIVENT PAS changer.

#### Glossaire, second lot

- **FR-007**: L'agent DOIT dresser l'inventaire des termes techniques des énoncés de la version courante. Chaque terme est défini, ou écarté avec un motif.
- **FR-008**: Le lot DOIT traiter au moins : prestations sociales non contributives, référendum sur un texte de loi, cotisations sociales et leurs allègements, prélèvements obligatoires, impôts de production, bénéfices exceptionnels, retraite par capitalisation, revenu national brut, EPR2, petits réacteurs modulaires, marché européen de l'électricité, commandement intégré de l'OTAN, métiers en tension, réductions automatiques de peine, concession autoroutière, agences et opérateurs de l'État.
- **FR-009**: Chaque définition DOIT respecter les règles de 009 (FR-013 à FR-015) : factuelle, 280 caractères au plus, source institutionnelle ouverte et vérifiée, relecture avant publication. Une définition NE DOIT PAS dire si une mesure est ambitieuse, coûteuse ou efficace.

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
- **SC-005**: Les nombres affichés sur l'écran du mode sont égaux à ceux du rapport de couverture de la version.

## Assumptions

- Le glossaire se publie sans nouvelle version des données et s'applique aux versions déjà publiées (009 FR-021).
- Les définitions entrent dans une pull request de données, distincte de celle des textes.
- L'effet de FR-004 sur de vrais répondants n'est pas mesurable par le site : les réponses ne sont jamais envoyées. Il se vérifie par le test avec cinq personnes.

## Décisions attendues du propriétaire

1. **Libellé du milieu** (FR-004) : « Neutre » est proposé parce que les positions des candidats portent déjà ce mot. Autre possibilité : « Ni d'accord, ni pas d'accord », plus explicite mais plus long sur mobile.
2. **Nombre de candidats sur l'écran du mode** (FR-010) : proposé avec le chiffre. Une phrase sans chiffre suffirait si la 017 est livrée en même temps.
