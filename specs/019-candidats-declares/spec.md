# Feature Specification: Tous les candidats déclarés au 28 décembre 2026, avec leurs positions sourcées

**Feature Branch**: `019-candidats-declares`

**Created**: 2026-12-28

**Status**: Rédigée et mise en œuvre à la demande du propriétaire ; relecture au moment de la fusion

**Input**: « Dans une approche speckit, fais le nécessaire pour actualiser mon site avec tous les candidats qui sont déclarés à la date d'aujourd'hui. Fais ensuite le nécessaire pour trouver un maximum de positions sourcées. »

## Contexte

Le corpus suit 18 candidats déclarés et 2 retirés. franceinfo en recense 37 au 2026-12-18. Vingt personnes qui ont annoncé leur candidature manquent. La plupart ont peu de couverture de presse, mais beaucoup ont un site ou un programme.

Le critère d'inclusion est public et le même pour tous (spec 002, FR-006) : une annonce personnelle, publique et datée. La notoriété, les sondages, le nombre de parrainages et le contenu du programme ne comptent pas.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Trouver chaque candidat déclaré (Priority: P1)

En tant que répondant, je retrouve dans les résultats toutes les personnes qui se sont déclarées candidates.

**Why this priority**: une liste incomplète revient à choisir les candidats à la place du répondant.

**Independent Test**: comparer `data/corpus/candidates.yaml` à la liste de franceinfo ; chaque écart est expliqué dans [candidatures.md](candidatures.md).

**Acceptance Scenarios**:

1. **Given** une personne qui a annoncé elle-même sa candidature, **When** la liste est mise à jour, **Then** elle y figure avec son étiquette, une date et une source.
2. **Given** une personne pressentie ou qui prépare une annonce, **When** la liste est mise à jour, **Then** elle n'y figure pas et la raison est écrite.
3. **Given** deux candidats, l'un connu et l'autre non, **When** leurs annonces remplissent le critère, **Then** ils sont traités de la même façon.

---

### User Story 2 - Voir des positions prouvées pour les nouveaux candidats (Priority: P1)

En tant que répondant, je lis pour chaque nouveau candidat les positions que l'on peut prouver, avec la citation et la source.

**Why this priority**: sans position, un candidat ajouté n'apprend rien au répondant.

**Independent Test**: tirer dix positions au hasard et retrouver chaque citation dans sa source.

**Acceptance Scenarios**:

1. **Given** un programme officiel, **When** il répond à une question de la banque, **Then** la position porte une valeur, une citation exacte, une source et une justification.
2. **Given** un sujet que le candidat n'aborde pas, **When** la recherche est finie, **Then** sa position reste inconnue. Elle n'est jamais déduite de son camp.
3. **Given** un programme qui laisse les choix de fond aux citoyens, **When** il est lu, **Then** seules les questions sur les référendums et les institutions reçoivent une position.

---

### User Story 3 - Lire des résultats clairs avec 38 candidats (Priority: P2)

En tant que répondant, je lis mon classement sans être gêné par le nombre de candidats.

**Why this priority**: le nombre de candidats double ; l'écran a été conçu avec 18 candidats.

**Independent Test**: jouer le parcours complet avec les nouvelles données, à 320 px et sur ordinateur.

**Acceptance Scenarios**:

1. **Given** un candidat dont trop peu de positions sont connues, **When** les résultats s'affichent, **Then** il apparaît à part, avec la raison, sans rang ni score global.
2. **Given** 38 candidats, **When** la page s'affiche à 320 px, **Then** aucun défilement horizontal n'apparaît.

### Edge Cases

- **Annonce personnelle sur une page sans date** : la date retenue est celle du premier document daté qui atteste la candidature. Le registre de recherche le dit.
- **Candidat désigné par un parti** : la désignation ne suffit pas. Il faut un propos ou un texte signé par la personne.
- **Programme d'une élection passée** : il reste utilisable si le candidat ne l'a pas remplacé et s'il date d'après le 2022-01-01. La source porte sa vraie date.
- **Candidat aux propos fantaisistes ou condamnés** : même critère et même présentation. Le site ne commente pas la personne.
- **Site officiel disparu ou détourné** : il n'est pas une source. Un résumé fait par un tiers n'en est pas une non plus.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La liste DOIT contenir chaque personne qui remplit le critère `declaration-publique-personnelle` au 2026-12-28, et seulement elles. Aucun autre critère ne s'applique.
- **FR-002**: Chaque ajout DOIT porter un propos ou un texte de la personne sur sa candidature, retrouvé mot pour mot dans la source en cache, et une preuve dans le registre de recherche (spec 008).
- **FR-003**: Les personnes examinées et non ajoutées DOIVENT être listées avec la raison.
- **FR-004**: Une position NE DOIT s'appuyer que sur une source que l'on peut attribuer au candidat : son programme, son site, son livre, ses propos cités, ou le programme du parti qu'il représente à cette élection.
- **FR-005**: Les annuaires et comparateurs de candidats NE DOIVENT jamais servir de source. Quand leur licence interdit de réutiliser leur contenu, ils ne servent pas non plus de piste.
- **FR-006**: Une mesure qui répond exactement à l'énoncé vaut ±2. Une mesure partielle, plus étroite ou plus large vaut ±1. Une formule ambiguë laisse la position inconnue.
- **FR-007**: Chaque position nouvelle DOIT être vérifiée par une seconde lecture, faite sans connaître la valeur proposée, avant d'être marquée relue. Une position en désaccord est corrigée ou écartée, et le compte rendu le dit.
- **FR-008**: Les rapports de couverture DOIVENT être recalculés avec la nouvelle liste.
- **FR-009**: Aucun fait judiciaire NE DOIT être écrit, dans les données comme dans les comptes rendus (spec 011).

### Key Entities

- **Candidat** : identifiant, nom, étiquette, statut, date et source du statut.
- **Preuve de candidature** : propos de la personne, source, contexte.
- **Position** : question, valeur, citation, source, justification, relecture.

## Success Criteria *(mandatory)*

- **SC-001**: Les 37 personnes de la liste de franceinfo sont dans le corpus, ou leur absence est expliquée.
- **SC-002**: 100 % des citations ajoutées sont retrouvées par `pnpm data:validate`, sans violation.
- **SC-003**: Chaque nouveau candidat dont un programme est accessible a été lu en entier pour toutes les questions de la banque active et de la banque cœur.
- **SC-004**: Au moins cinq nouveaux candidats sont classés en mode court pour une personne qui répond à tout. **Non atteint au 2026-12-29** : aucun ne l'est. Il faut 60 % de positions connues ; Olivier Becht, le mieux couvert, en a 39 %. Les textes publiés à ce jour ne permettent pas d'aller plus loin sans deviner.
- **SC-005**: Le nombre de positions connues des candidats déjà présents ne baisse pas.

## Assumptions

- « À la date d'aujourd'hui » désigne le 2026-12-28.
- Le site public ne change qu'à la publication d'une nouvelle version du jeu de données. Fusionner la pull request de données ne suffit pas.
- Les candidatures seront revues après la liste officielle du Conseil constitutionnel, en mars 2027 (spec 002, FR-006).

## Hors périmètre

- Nouvelles questions : la banque n'est pas modifiée.
- Exemplarité (spec 011).
- Changement des écrans de résultats, sauf défaut bloquant constaté avec 38 candidats.
