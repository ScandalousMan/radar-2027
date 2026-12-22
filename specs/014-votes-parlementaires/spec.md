# Feature Specification: Votes parlementaires comme source de positions

**Feature Branch**: `014-votes-parlementaires`

**Created**: 2026-12-21

**Status**: Validée sur le plafond ±1 (propriétaire, 2026-12-21)

**Input**: « On m'a recommandé d'utiliser les votes réellement exprimés par les candidats ou leurs groupes à l'Assemblée nationale pour documenter leur positionnement. Ces votes pourraient même permettre de renforcer la banque de questions, surtout sur les thèmes qui manquent de questions sourcées. »

## Décision du propriétaire (2026-12-21)

Seul le **vote nominatif** du candidat peut devenir une position. Le vote de son **groupe** est affiché à côté comme contexte, sans effet sur la proximité. FR-013a de la 002 reste inchangée.

Une position fondée sur un seul vote est **plafonnée à ±1** (FR-005). La règle des cosignatures d'amendement (−2 conservé) ne change pas : une cosignature est une initiative personnelle, un vote ne dit pas l'intensité.

## Ce que les votes peuvent apporter (mesuré le 2026-12-21)

Source : archives officielles de data.assemblee-nationale.fr, 15e, 16e et 17e législatures, 19 029 scrutins, soit 859 sur l'ensemble d'un texte. Le reste porte surtout sur des amendements et des articles.

Six des 17 candidats déclarés ont des votes nominatifs dans ces archives :

| Candidat | Votes exprimés | dont ensemble d'un texte | Positions manquantes, banque active (87) |
|---|---|---|---|
| Delphine Batho | 2 045 | 184 | 54 |
| Gabriel Attal | 2 066 | 163 | 30 |
| Fabien Roussel | 888 | 156 | 20 |
| Nicolas Dupont-Aignan | 513 | 148 | 16 |
| Jean-Luc Mélenchon | 1 016 | 165 | 16 |
| Marine Le Pen | 1 828 | 225 | 7 |

Trois limites en découlent :

- **Onze candidats n'y gagnent rien**, dont Nathalie Arthaud, Anasse Kazib et Dominique de Villepin, déjà sous 60 % de couverture. Bruno Retailleau (Sénat) et Raphaël Glucksmann (Parlement européen) votent dans d'autres assemblées.
- **Beaucoup de sujets n'ont pas de vote exploitable.** Un sondage par mots-clés dans les titres n'a rien trouvé sur le cannabis, la GPA, les polices municipales, le service national ou les signes religieux dans le sport. Il a trouvé des votes directs sur la présomption de légitime défense, les déserts médicaux et les réseaux sociaux pour les mineurs.
- **Un groupe n'est pas toujours uni** : au moins 90 % des votants d'un groupe ont voté pareil dans 5 002 cas sur 5 841 (86 %), sur l'ensemble d'un texte et pour les groupes d'au moins 5 votants.

## User Scenarios & Testing

### User Story 1 - Compléter les positions par des votes nominatifs (Priority: P1)

En tant que propriétaire, j'obtiens, pour chaque position manquante d'un candidat qui a été député, les scrutins où il a voté et qui portent sur la mesure précise de la question.

**Why this priority**: c'est le gain direct, surtout pour Delphine Batho, sous 60 % dans les deux modes.

**Independent Test**: lancer la recherche pour un candidat et une question ; vérifier que chaque vote proposé se retrouve à l'identique sur la page officielle du scrutin.

**Acceptance Scenarios**:

1. **Given** une question sans position pour un candidat ancien ou actuel député, **When** la recherche est lancée, **Then** elle liste ses votes dont le titre ou le dossier correspond, avec numéro, date, objet exact, sens du vote et lien.
2. **Given** un vote sur un amendement de suppression, **When** une position est proposée, **Then** son sens est établi à partir du texte visé, et la justification l'écrit en clair.
3. **Given** un candidat absent, non votant, ou dont aucun vote ne porte sur la mesure, **When** la recherche se termine, **Then** aucune position n'est proposée.
4. **Given** un vote et une déclaration ou un programme plus récent qui se contredisent, **When** la position est relue, **Then** les deux sont signalés et rien n'est écrasé sans relecture.

### User Story 2 - Voir le vote et celui du groupe (Priority: P2)

En tant que répondant, sur une position tirée d'un vote, je vois ce qui a été voté, comment le candidat a voté et comment son groupe s'est réparti.

**Why this priority**: le contexte évite de surinterpréter un vote, mais il ne change aucun score.

**Independent Test**: ouvrir le détail d'une telle position ; retirer les données de groupe et constater que tous les scores sont identiques.

**Acceptance Scenarios**:

1. **Given** une position appuyée sur un vote, **When** son détail s'affiche, **Then** il indique l'objet du scrutin, la date, le sens du vote, le lien, et la répartition pour, contre, abstention du groupe d'alors.
2. **Given** un candidat sans vote nominatif, **When** le vote d'un groupe lié à son parti est connu, **Then** il peut être montré comme contexte, avec la mention « ce n'est pas le vote du candidat », et la position reste « inconnue ».

### User Story 3 - Renforcer la banque sur les thèmes pauvres (Priority: P3)

En tant que propriétaire, je reçois une courte liste de questions possibles tirées de scrutins, pour les thèmes complétés sous le minimum en v7 : Santé, Sécurité, Numérique et Société.

**Why this priority**: utile, mais une nouvelle question n'aide que si les candidats jamais députés peuvent aussi y être documentés.

**Independent Test**: vérifier, pour chaque question proposée, la grille de neutralité et le nombre de candidats documentables.

**Acceptance Scenarios**:

1. **Given** les questions de réserve existantes, **When** des votes les documentent, **Then** elles sont proposées avant toute nouvelle question.
2. **Given** une nouvelle question, **When** elle est proposée, **Then** elle porte sur une mesure et non sur un texte de loi entier, et au moins 8 candidats sont documentables, dont au moins 2 sans vote à l'Assemblée.

### Edge Cases

- **Loi fourre-tout** : un vote sur l'ensemble d'un texte ne vaut pas position sur l'une de ses mesures, sauf si la mesure est l'objet du texte.
- **Vote contre pour une autre raison** (texte jugé trop faible, méthode contestée) : si l'explication de vote le dit, la position n'est pas inférée du seul vote.
- **Mise au point** : un député peut déclarer après coup avoir voulu voter autrement. Le vote officiel ne change pas ; la mise au point est relevée et le vote n'est pas utilisé seul.
- **Homonymes** : l'identité repose sur l'identifiant officiel du député, jamais sur le nom (Fabien, Cédric et Fabrice Roussel ont tous siégé).
- **Plusieurs lectures d'un texte** : la dernière lecture où le candidat a voté est retenue ; un changement de sens est signalé.
- **Votes d'un ministre** : un ministre ne vote pas ; l'action du gouvernement ne lui est pas attribuée comme vote.

## Requirements

- **FR-001**: Le système DOIT lire les scrutins depuis les archives officielles de l'Assemblée (15e à 17e législatures), gardées dans le cache local non versionné, avec leur date et leur empreinte.
- **FR-002**: Chaque candidat concerné DOIT être relié à son identifiant officiel de député, vérifié sur une page de scrutin.
- **FR-003**: La recherche DOIT produire des pistes, jamais des positions. Une position reste rédigée en brouillon par l'agent, puis relue selon les règles existantes.
- **FR-004**: Un vote ne DOIT fonder une position que s'il est nominatif, exprimé, et porte directement sur la mesure de la question.
- **FR-005**: Un vote pour ou contre donne au plus **+1 ou −1** lorsqu'il est la seule preuve ; ±2 exige une seconde preuve personnelle de même sens. Une abstention seule ne donne aucune position.
- **FR-006**: La position DOIT garder le niveau de preuve « déclaration ou vote » et céder devant un livre ou un programme.
- **FR-007**: La source citée DOIT être la page officielle du scrutin, et la citation contenir le nom du candidat dans la liste de son vote.
- **FR-008**: Le vote d'un groupe NE DOIT JAMAIS créer une position, modifier un score, une couverture ou un classement.
- **FR-009**: Les mêmes critères DOIVENT être appliqués à tous les candidats, y compris pour chercher les votes qui contredisent une position déjà publiée.
- **FR-010**: Le rapport de campagne DOIT indiquer la couverture avant et après pour les 17 candidats, afin de montrer si l'écart entre députés et non-députés s'accroît.
- **FR-011**: Les données publiées DOIVENT rester dans le budget existant ; les archives brutes ne sont ni versionnées ni publiées.

## Success Criteria

- **SC-001**: 100 % des votes cités sont identiques à la page officielle du scrutin.
- **SC-002**: les 143 positions manquantes de la banque active des six candidats ont chacune été cherchées ; chaque absence de vote utilisable est consignée.
- **SC-003**: supprimer toutes les données de groupe ne change aucun score, aucun rang et aucune couverture.
- **SC-004**: aucune position publiée ne repose sur une abstention seule ou sur le vote d'un groupe.

Aucun objectif chiffré de couverture n'est fixé : le nombre de votes réellement utilisables n'est pas connu avant la campagne, et un quota pousserait à forcer des positions.

## Découpage

| Lot | Contenu | Dépend de | Parallélisable |
|---|---|---|---|
| A | Lecture des archives, identifiants, recherche par question (FR-001 à FR-003) | validation de cette spec | non |
| B | Campagne sur les positions manquantes : Batho ; Attal et Roussel ; Dupont-Aignan, Mélenchon et Le Pen | A | oui, 3 agents |
| C | Affichage du vote et du groupe (US2) | A | oui, avec B |
| D | Questions de réserve, puis nouvelles questions (US3) | B | non |
| E | Publication d'une nouvelle version des données | B et D | non |

Hors périmètre : scrutins du Sénat et du Parlement européen, à traiter ensuite avec les mêmes règles pour Bruno Retailleau et Raphaël Glucksmann.

## Tranché le 2026-12-22 (lot C)

- Le vote et la répartition du groupe sont gardés **dans le corpus**, en bloc `vote` des sources de scrutin, écrit depuis l'archive par `pnpm data:votes annotate` ; la publication reste reproductible sans l'archive.
- **Assemblée seule** : les scrutins du Sénat et du Parlement européen gardent l'affichage habituel (citation et source).
- Les **noms de groupes** viennent d'une table versionnée, `groupes-parlementaires.yaml`, chaque nom relevé sur une page officielle de scrutin.
- **US2 scénario 2 reporté** (T023) : il demande un choix éditorial par question et par candidat.

## Positions déjà publiées à relire (lot B)

Sept positions `reviewed` valent ±2 et ne citent que des votes. Aucune n'est modifiée par cette spec ; chacune est soumise au propriétaire dans la PR de données.

| Candidat | Question | Valeur | Votes cités | Banque v7 |
|---|---|---|---|---|
| Delphine Batho | `travail-retraite-au-dela-64-ans` | −2 | 1 | active |
| Gabriel Attal | `immigration-amende-sejour-irregulier` | −2 | 1 | active |
| Gabriel Attal | `societe-aide-active-a-mourir` | +2 | 3 lectures du même texte | active |
| Marine Le Pen | `societe-aide-active-a-mourir` | −2 | 2 lectures du même texte | active |
| Raphaël Glucksmann | `securite-reconnaissance-faciale-police` | −2 | plusieurs amendements, une séance | active |
| Bruno Retailleau | `justice-imprescriptibilite-crimes-sexuels-mineurs` | +2 | 1 | réserve |
| Bruno Retailleau | `economie-nationaliser-arcelormittal` | −2 | 1 | réserve |

**Tranché le 2026-12-22 (T014)** :

- Les lectures successives d'un même texte, et plusieurs amendements de même objet dans une même séance, comptent pour **un seul vote** : elles confirment le sens, pas l'intensité.
- Un vote sur l'ensemble d'un texte à plusieurs mesures est admis (±1 au plus) quand la mesure de la question est l'objet même du texte.
- Une signature « M. X et les membres du groupe », sans liste nominative, n'est pas une cosignature personnelle.
- Le propriétaire peut garder ±2 sur un vote seul, par exception motivée dans la justification (Retailleau, imprescriptibilité : vote contre son groupe).

| Candidat | Question | Décision |
|---|---|---|
| Delphine Batho | `travail-retraite-au-dela-64-ans` | −2 gardé, PPL n° 959 cosignée ajoutée comme source |
| Gabriel Attal | `immigration-amende-sejour-irregulier` | −1 |
| Gabriel Attal | `societe-aide-active-a-mourir` | +1 ; tribune avec Line Renaud (mai 2025) à retrouver |
| Marine Le Pen | `societe-aide-active-a-mourir` | −1 ; déclaration explicite à chercher |
| Raphaël Glucksmann | `securite-reconnaissance-faciale-police` | −2 gardé, lettre ouverte cosignée (décembre 2023) ajoutée |
| Bruno Retailleau | `justice-imprescriptibilite-crimes-sexuels-mineurs` | +2 gardé par exception |
| Bruno Retailleau | `economie-nationaliser-arcelormittal` | −1 |

**Tranché le 2026-12-22 (T015, règle `VOTE-CAP`)** :

- L'exception motivée s'inscrit dans un champ dédié de la position, `voteCapException` (`by`, `at`, `reason`), et non dans le texte de la justification ni dans un fichier de gouvernance.
- Elle revient au relecteur de la position (`by` = `reviewer`, jamais l'auteur) et entre dans l'empreinte de relecture : la modifier oblige à relire la position. Son absence ne change pas l'empreinte des positions déjà relues.
- Une exception sans objet (valeur ±1, ou une source autre qu'une page de scrutin) est refusée, pour qu'aucune ne survive à la correction de la position.
- Elle reste une donnée interne, jamais publiée : la justification publique dit déjà pourquoi ±2 est gardé.
- Une page de scrutin se reconnaît à son adresse (Assemblée : `/dyn/<législature>/scrutins/`, y compris `questions.` ; Sénat : `/scrutin-public/` ; Parlement européen : résultats des votes par appel nominal, `PV-…-RCV`), car le type `declaration_vote` couvre aussi les comptes rendus de séance.
- La règle ne contrôle que les positions relues ; un brouillon à ±2 est refusé à sa relecture (`data:review` l'exécute).

## Tranché le 2026-12-22 (lot D)

- Un vote se lit sur le **texte adopté**, pas sur son titre : la loi de 2026 dite « présomption de légitime défense » ne crée plus cette présomption, elle ne documente donc pas la question.
- Un amendement cosigné qui renforce une interdiction vaut soutien à cette interdiction, à pleine valeur (Le Pen, réseaux sociaux avant 15 ans : +2).
