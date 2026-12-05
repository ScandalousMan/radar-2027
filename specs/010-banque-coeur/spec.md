# Feature Specification: Banque cœur de 100 questions renseignées pour tous les candidats

**Feature Branch**: `010-banque-coeur`

**Created**: 2026-12-05

**Status**: Draft

**Input**: User description: "Is there a bank of 100 questions backed by evidences for all the declared candidates? Identify which topics/questions have been discussed by a high number of candidates. If they don't overlap with existing question bank, add it to the corpus. Then [define the core bank and a gap check] then [run a targeted campaign on the gaps]." (demande recopiée dans [demande.md](demande.md))

## Vocabulaire

- **Candidat déclaré** : candidat de `candidates.yaml` au statut `declared` (17 au 2026-12-05, François Ruffin s'étant retiré).
- **Position connue** : position relue, sourcée, de valeur −2 à +2 (« neutre » compte, « inconnue » ne compte pas), comme en 009.
- **Couverture d'une question (c_q)** : nombre de candidats déclarés dont la position sur la question est connue.
- **Banque cœur** : liste nommée, versionnée dans le corpus, d'environ 100 questions que le projet s'engage à renseigner pour tous les candidats déclarés. Elle est distincte de la **banque active** de 009 (calculée à chaque publication par le minimum de couverture `k`) : la banque cœur est un objectif de sourçage, pas une règle de sélection.
- **Paire cœur** : couple (question cœur × candidat déclaré). Elle est **renseignée** (position connue), **épuisée** (recherche consignée sans position personnelle trouvée, 008 `NOT_FOUND` ou `NO_PERSONAL_POSITION`), **en relecture** (position `draft`) ou **ouverte**.
- **Objectif cœur** : c_q ≥ 14 (sur 17) pour chaque question cœur.

## Contexte

Mesure sur le corpus au 2026-12-05 (17 candidats déclarés, positions relues) :

- 310 questions actives au corpus ; distribution de c_q : 5 questions à 14, 4 à 13, 8 à 12, 7 à 11, 15 à 10, puis 267 à 9 ou moins (14 à 0).
- Une banque de 100 questions prises par couverture décroissante, avec au moins 4 enjeux distincts par thème, a une couverture minimale de 5, médiane de 9 : 903 paires renseignées sur 1 700, et **497 positions manquent** pour amener chaque question à 14.
- Couverture des candidats sur cette banque : Batho 11, Arthaud 23, Kazib 27, Asselineau 41, Philippe 44, Attal 46, Glucksmann 49 … Mélenchon 77 (sur 100).
- La banque a été rédigée en 002 à partir des thèmes, pas des débats : des sujets que la plupart des candidats ont abordés en 2025-2026 peuvent manquer.

Le data:gaps de 009 classe les trous par gain pour l'indice de proximité (candidats proches de 60 %) ; il ne dit rien de la complétude d'une banque fixe. Cette spec ajoute cet objectif fixe et mesurable, sans changer la sélection, le score ni la publication.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ajouter les sujets largement débattus qui manquent (Priority: P1)

En tant que propriétaire, je veux que la banque contienne les sujets sur lesquels la plupart des candidats déclarés se sont exprimés, pour que les questions cœur soient celles qu'on peut réellement renseigner pour tous.

**Why this priority**: une question que peu de candidats ont abordée ne peut pas atteindre l'objectif cœur, quel que soit l'effort de recherche ; partir des débats réels rend l'objectif atteignable.

**Independent Test**: un dossier de relecture liste les sujets repérés, leur recouvrement avec la banque (question existante la plus proche) et les nouvelles questions ; chaque nouvelle question passe la validation du corpus et la grille de neutralité.

**Acceptance Scenarios**:

1. **Given** un sujet repéré comme abordé par au moins 9 candidats déclarés, **When** une question existante porte la même affirmation, **Then** aucune question n'est ajoutée et le dossier nomme la question existante.
2. **Given** un sujet repéré sans question équivalente, **When** il est ajouté, **Then** la nouvelle question a un énoncé neutre (grille 002 cochée), un thème principal, un enjeu propre, une polarité, et les sources montrant que le sujet est débattu sont citées dans le dossier.
3. **Given** une nouvelle question, **When** elle n'a pas encore été relue, **Then** elle reste `draft` et n'entre ni dans la banque cœur ni dans aucune version publiée.

---

### User Story 2 - Une banque cœur définie et vérifiée (Priority: P1)

En tant que propriétaire, je dispose d'une liste explicite d'environ 100 questions cœur, équilibrée entre les thèmes, et la validation du corpus refuse une liste mal formée.

**Why this priority**: sans liste nommée, « 100 questions renseignées pour tous » n'est ni mesurable ni pilotable.

**Independent Test**: proposer la liste par la règle de constitution, la valider, puis l'altérer (question inconnue, deux questions du même enjeu, thème sous le minimum) et vérifier que la validation échoue en nommant le défaut.

**Acceptance Scenarios**:

1. **Given** le corpus, **When** la proposition de banque cœur est générée, **Then** elle compte entre 96 et 104 questions, au moins 4 enjeux distincts par thème, au plus une question par enjeu, uniquement des questions `active`, et l'ordre de choix est déterministe (couverture décroissante, puis identifiant).
2. **Given** une liste où figure une question absente, `draft` ou `retired`, ou deux questions du même enjeu, ou un thème à moins de 4 questions, **When** la validation s'exécute, **Then** elle échoue en nommant la question ou le thème.
3. **Given** une question cœur, **When** elle est retirée du corpus par une décision ultérieure, **Then** la validation exige qu'elle soit aussi retirée de la liste, avec la date et le motif.

---

### User Story 3 - Voir les trous de la banque cœur (Priority: P1)

En tant que propriétaire, je lis un rapport qui dit, pour chaque question cœur et chaque candidat déclaré, où en est la paire, et qui regroupe les paires ouvertes en missions prêtes à confier à l'orchestrateur de recherche.

**Why this priority**: c'est l'instrument qui dirige la campagne et mesure son avancement.

**Independent Test**: générer le rapport sur le corpus courant et vérifier les totaux à la main sur trois questions et deux candidats.

**Acceptance Scenarios**:

1. **Given** le corpus, **When** le rapport est généré, **Then** il donne : le nombre de questions cœur à l'objectif, la distribution de c_q, la couverture cœur de chaque candidat, et l'état de chacune des paires (renseignée, en relecture, épuisée, ouverte).
2. **Given** une paire pour laquelle un journal 008 consigne une lacune `NOT_FOUND` ou `NO_PERSONAL_POSITION` pour ce candidat et cette question, **When** le rapport est généré, **Then** elle est « épuisée », compte à part, et n'apparaît pas dans les missions.
3. **Given** les paires ouvertes, **When** les missions sont listées, **Then** elles sont regroupées par candidat × thème, les candidats à la plus faible couverture cœur d'abord, puis les questions les plus proches de l'objectif.
4. **Given** le rapport versionné, **When** le corpus change sans que le rapport soit régénéré, **Then** la vérification du dépôt le signale.

---

### User Story 4 - Mener la campagne ciblée sur les paires ouvertes (Priority: P2)

En tant que propriétaire, je fais traiter les missions du rapport par l'orchestrateur et le chercheur de 008, en commençant par les candidats les moins couverts, et chaque paire en sort renseignée (position relue) ou épuisée (recherche consignée).

**Why this priority**: seul le sourçage augmente la couverture ; il dépend des trois récits précédents.

**Independent Test**: lancer un lot de missions, vérifier que chaque paire traitée a une preuve conforme à 008 et une position `draft` puis relue, ou une lacune consignée, et que le rapport régénéré reflète l'avancement.

**Acceptance Scenarios**:

1. **Given** une mission du rapport, **When** le chercheur la traite, **Then** chaque paire produit soit une position assortie d'une source primaire vérifiée, soit une lacune consignée dans le journal ; aucune position n'est déduite du parti ni d'un agrégateur.
2. **Given** des positions issues de la campagne, **When** elles n'ont pas été relues, **Then** elles n'entrent dans aucun calcul ; leur relecture suit la pratique du projet (au-delà de 10, validation au nom du propriétaire après vérification indépendante).
3. **Given** la fin d'un lot, **When** le rapport est régénéré, **Then** le nombre de paires ouvertes a baissé du nombre de paires traitées.

### Edge Cases

- Un candidat se retire ou un nouveau est déclaré : c_q, l'objectif et les paires se recalculent sur les candidats déclarés ; la liste cœur ne change pas.
- Un candidat n'a jamais abordé un sujet (cas probable pour Batho, Arthaud, Kazib) : la paire devient épuisée ; l'objectif 14/17 tolère trois candidats sans position.
- Une nouvelle question n'a aucune position : la proposition ne la retient pas (c_q = 0) ; le propriétaire peut l'inscrire dans la liste, une fois `active`, en consignant l'écart.
- Deux questions cœur portent sur des sujets proches sans partager l'enjeu : autorisé ; la grille d'enjeux de 007 fait foi.
- Une lacune « épuisée » ancienne : elle le reste jusqu'à ce qu'une nouvelle preuve existe ; rien n'impose de refaire la recherche.
- Une paire a une position `draft` et une lacune : elle est « en relecture ».

## Requirements *(mandatory)*

### Functional Requirements

#### Sujets largement débattus

- **FR-001**: L'agent DOIT produire un dossier de relecture des sujets abordés par un grand nombre de candidats déclarés en 2025-2026, avec pour chacun : le nombre estimé de candidats et leurs noms, au moins une source montrant le débat, la question existante la plus proche et le verdict (recouvre / nouveau).
- **FR-002**: Chaque sujet nouveau retenu (estimation ≥ 9 candidats) DOIT devenir une question du corpus conforme à 002 (énoncé neutre, grille de neutralité, thème, enjeu, polarité), d'abord `draft`, activée seulement après relecture.
- **FR-003**: Une source citée pour montrer qu'un sujet est débattu NE DOIT PAS servir de source de position ; les positions des candidats sur ces questions passent par la campagne (FR-010).

#### Banque cœur

- **FR-004**: Le corpus DOIT comporter une liste de banque cœur : pour chaque question, son identifiant, la date d'entrée, et pour une sortie, sa date et son motif. La liste est modifiée uniquement par revue de code.
- **FR-005**: Le système DOIT proposer une banque cœur par une règle déterministe : au moins 4 enjeux distincts par thème choisis par c_q décroissante, puis complément par c_q décroissante jusqu'à 100 questions, une question par enjeu, ex æquo départagés par l'identifiant. La proposition ne modifie pas la liste ; la liste en vigueur est celle relue, et elle PEUT s'écarter de la proposition (par exemple pour une question nouvelle encore sans position, choisie sur son nombre estimé de candidats) : chaque écart est consigné dans le dossier de relecture avec son motif.
- **FR-006**: La validation du corpus DOIT échouer si une question de la liste est inconnue ou n'est pas `active`, si deux questions partagent un enjeu, si un thème compte moins de 4 questions, ou si la liste compte moins de 96 ou plus de 104 questions.
- **FR-007**: La banque cœur NE DOIT avoir aucun effet sur la sélection, le score, la publication ni les liens partagés.

#### Rapport des trous

- **FR-008**: Le système DOIT produire un rapport versionné de la banque cœur donnant : questions à l'objectif (c_q ≥ 14), distribution de c_q, couverture cœur par candidat, état de chaque paire (renseignée, en relecture, épuisée, ouverte), et les paires ouvertes regroupées en missions candidat × thème, ordonnées par couverture cœur croissante du candidat puis par écart à l'objectif croissant.
- **FR-009**: La vérification du dépôt DOIT échouer si le rapport versionné ne correspond pas au corpus (rapport périmé). L'atteinte de l'objectif cœur NE DOIT PAS faire échouer la vérification : c'est une mesure d'avancement.

#### Campagne

- **FR-010**: Les missions du rapport DOIVENT pouvoir être confiées telles quelles à l'orchestrateur de 008 ; chaque paire traitée DOIT aboutir à une preuve conforme à 008 avec position `draft`, ou à une lacune consignée dans le journal de mission.
- **FR-011**: La campagne DOIT commencer par les candidats à la plus faible couverture cœur (au 2026-12-05 : Batho, Arthaud, Kazib, Asselineau, Philippe, Attal) et suivre les règles de 008 et 009 (sources primaires, pas d'imputation de parti, agrégateur = piste).
- **FR-012**: Les positions de la campagne DOIVENT être relues avant tout calcul (002) ; la publication d'une nouvelle version est une décision séparée du propriétaire.

### Key Entities

- **Banque cœur** : liste d'identifiants de questions avec date d'entrée et, le cas échéant, date et motif de sortie.
- **Paire cœur** : question cœur × candidat déclaré, avec son état dérivé.
- **Mission cœur** : regroupement des paires ouvertes d'un candidat sur un thème, transmissible à l'orchestrateur.
- **Sujet débattu** : entrée du dossier de relecture (sujet, estimation de couverture, sources, question proche, verdict).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: La banque cœur en vigueur compte 96 à 104 questions, au moins 4 par thème pour les 18 thèmes, et passe la validation ; toute altération listée en US2 la fait échouer.
- **SC-002**: Le rapport classe 100 % des paires cœur dans exactement un état, et ses totaux concordent avec un décompte manuel sur un échantillon de 3 questions × 2 candidats.
- **SC-003**: Au moins 10 sujets largement débattus ont été examinés ; chaque sujet nouveau retenu a une question relue dans le corpus.
- **SC-004**: À l'issue du premier lot de campagne, au moins 100 paires cœur ont changé d'état (ouverte → renseignée ou épuisée), et la couverture cœur de chacun des 5 candidats les moins couverts a progressé.
- **SC-005**: Objectif de long terme, suivi par le rapport sans conditionner la clôture de la spec : 100 % des questions cœur à c_q ≥ 14, ou à c_q + paires épuisées = 17.
- **SC-006**: 0 position de la campagne n'est dans un calcul avant relecture ; 0 position n'a un agrégateur ou un parti pour seule source.

## Assumptions

- Taille (≈ 100), objectif (14/17) et minimum par thème (4) sont des valeurs par défaut posées par l'agent sur la mesure du 2026-12-05 ; elles se changent par une simple modification des constantes et de la spec.
- La banque cœur n'est pas publiée sur le site et ne change pas la sélection ; une spec ultérieure pourra décider de la publier comme banque active.
- Les questions nouvelles sont rédigées et relues selon la pratique du projet (agent auteur, relecture `adrien`, validation automatisée au-delà de 10 éléments après vérification indépendante).
- La campagne réutilise l'orchestrateur (Opus) et le chercheur (Sonnet) de 008, extraction en session, jamais `data:extract` payant.
- Le data:gaps de 009 reste inchangé ; le rapport cœur est un outil distinct.
