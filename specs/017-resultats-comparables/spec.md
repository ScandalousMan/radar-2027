# Feature Specification: Un seul classement, des fiches qui montrent les accords et les désaccords

**Feature Branch**: `017-resultats-comparables`

**Created**: 2026-12-24 (révisée le 2026-12-26)

**Status**: Validée par le propriétaire le 2026-12-27

**Input**: Premiers retours d'utilisateurs (tableau complet dans la [016](../016-textes-clairs/spec.md)) : le mode complet écarte des candidats faute de données ; les résultats ne semblent pas départager les candidats.

Décisions du propriétaire (2026-12-26) :

- **Un seul classement par questionnaire.** Le classement supplémentaire sur les questions du mode court, proposé dans la première version de cette spec, est abandonné.
- **Pour chaque candidat**, montrer l'accord sur les sujets clés, les sujets où l'on est le plus aligné et ceux où l'on est le moins aligné.
- Le message de classement serré est retenu, à cinq points.
- La fiche proposée est validée (2026-12-27). Ses titres suivent la [charte de rédaction](../../docs/charte-redaction.md) : « Vos sujets clés », « Vous êtes le plus alignés », « Vous êtes le moins alignés ».

## Contexte

Un candidat est classé si sa position est connue sur au moins 60 % des questions répondues. Pour une personne qui répond à tout en v8, le mode court classe 14 candidats et le mode complet 10 (médianes). Au moins un des deux premiers du mode court disparaît du mode complet dans 59 % de 4 000 cas simulés.

Sans second classement, la réponse tient en trois points :

1. **Trouver les positions manquantes.** La v9 fera passer la médiane du mode complet de 10 à 12.
2. **Prévenir** du nombre de candidats classés avant le choix du mode (016, FR-010).
3. **Ne plus faire disparaître les candidats non classés** : leur fiche montre ce que l'on sait, sujet par sujet, sans rang ni pourcentage global.

Les scores serrés viennent en partie des réponses neutres (016). Choisir des questions plus clivantes ne gagnerait que 2 points d'écart et ferait perdre 2 candidats classés. Étirer les pourcentages serait trompeur. Il reste à montrer ce qui sépare les candidats.

Limite mesurée : beaucoup de sujets sont à égalité, car ils comptent peu de questions. La troisième place des « plus proches » est à égalité avec la quatrième dans 51 % des cas en mode court et 34 % en mode complet. La règle d'affichage doit en tenir compte.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Voir d'un coup d'œil où je rejoins chaque candidat (Priority: P1)

En tant que répondant, je lis pour chaque candidat mon accord sur chacun de mes sujets clés, les sujets où nous sommes le plus proches et ceux où nous le sommes le moins.

**Why this priority**: c'est la demande du propriétaire et la réponse à « un peu de chaque candidat » : deux candidats à 60 % peuvent l'être pour des raisons opposées.

**Independent Test**: ouvrir un résultat, relever les pourcentages par sujet dans le détail de trois candidats, et retrouver les mêmes sujets et les mêmes valeurs dans leur résumé.

**Acceptance Scenarios**:

1. **Given** un candidat classé, **When** le classement s'affiche, **Then** son résumé montre l'accord global, chacun des 3 à 5 sujets clés avec son pourcentage, puis jusqu'à trois autres sujets les plus proches et jusqu'à trois autres les moins proches.
2. **Given** un sujet clé, **When** il est aussi le plus ou le moins proche, **Then** il reste dans la liste des sujets clés et n'est pas répété.
3. **Given** un sujet sans assez de données, **When** c'est un sujet clé, **Then** il est affiché « pas assez de données » ; sinon il n'apparaît pas dans le résumé.
4. **Given** le résumé, **When** le répondant touche un sujet, **Then** il arrive aux questions de ce sujet dans la fiche du candidat.
5. **Given** un téléphone de 320 px, **When** le classement s'affiche, **Then** les sujets clés sont visibles et le reste s'ouvre d'un geste.

---

### User Story 2 - Garder les candidats non classés sous les yeux (Priority: P1)

En tant que répondant, je vois pourquoi un candidat n'est pas classé et ce que l'on sait de lui.

**Why this priority**: c'est le retour le plus gênant ; un candidat premier la veille disparaît le lendemain.

**Independent Test**: ouvrir un résultat du mode complet avec au moins un candidat non classé et vérifier son résumé.

**Acceptance Scenarios**:

1. **Given** un candidat non classé, **When** les résultats s'affichent, **Then** il indique combien de ses positions sont connues, combien il en faudrait, et montre ses sujets calculables avec les mêmes règles que les autres.
2. **Given** ce candidat, **When** son résumé s'affiche, **Then** aucun rang, aucun pourcentage global et aucune comparaison avec les candidats classés n'y figurent.
3. **Given** un candidat sans aucun sujet calculable, **When** les résultats s'affichent, **Then** seule la raison est affichée.

---

### User Story 3 - Voir ce qui sépare mes premiers candidats (Priority: P2)

En tant que répondant, je vois les questions sur lesquelles mes candidats les plus proches s'opposent, avec ma réponse.

**Why this priority**: elle aide à se décider sur des positions sourcées plutôt que sur un pourcentage.

**Independent Test**: relever à la main les plus grands écarts entre les deux premiers candidats et les comparer à la liste affichée.

**Acceptance Scenarios**:

1. **Given** au moins deux candidats classés, **When** la section s'affiche, **Then** elle compare les deux premiers et montre au plus cinq questions, du plus grand désaccord au plus petit, avec la réponse du répondant et la source de chaque position.
2. **Given** la section, **When** le répondant choisit deux autres candidats, **Then** la même règle s'applique.
3. **Given** deux candidats sans désaccord sur les questions répondues, **When** la section s'affiche, **Then** elle le dit.

---

### User Story 4 - Lire honnêtement un classement serré (Priority: P3)

En tant que répondant, je suis averti quand l'écart est trop faible pour que l'ordre compte.

**Why this priority**: un rang donne une impression de précision que quelques points ne justifient pas.

**Independent Test**: ouvrir un résultat où trois candidats tiennent en cinq points et un autre où le premier a dix points d'avance.

**Acceptance Scenarios**:

1. **Given** des candidats à cinq points ou moins du premier, **When** le classement s'affiche, **Then** un message indique leur nombre et dit que l'ordre peut changer avec une ou deux réponses.
2. **Given** tous les candidats classés entre 40 et 59 %, **When** le classement s'affiche, **Then** un message dit que les réponses ne rapprochent nettement d'aucun candidat, sans présenter ce résultat comme une erreur.

### Edge Cases

- **Égalité à la dernière place d'une liste** : le sujet qui repose sur le plus de questions passe d'abord, puis l'ordre habituel des sujets.
- **Peu de sujets calculables** : les « plus proches » sont remplis d'abord, puis les « moins proches » ; un sujet n'est jamais dans les deux.
- **Tous les autres sujets au même pourcentage** : une seule ligne le dit, sans liste.
- **Un « plus proche » faible** (45 %, par exemple) : il est affiché avec son pourcentage ; le titre reste relatif au candidat.
- **Mode court** : un sujet repose sur deux questions. Le résumé indique ce nombre, et un seul désaccord y pèse la moitié du résultat.
- **Anciens liens** : ils affichent les mêmes scores et les mêmes rangs, avec le nouveau résumé.

## Requirements *(mandatory)*

### Functional Requirements

#### Résumé par candidat

- **FR-001**: La page de résultats DOIT présenter un seul classement. Aucun autre rang ni score global NE DOIT être calculé sur une partie des questions.
- **FR-002**: Le résumé de chaque candidat DOIT montrer tous les sujets clés, dans l'ordre habituel, avec leur pourcentage ou « pas assez de données ».
- **FR-003**: Il DOIT montrer ensuite au plus trois sujets les plus proches et au plus trois les moins proches, pris parmi les sujets qui ne sont pas des sujets clés.
- **FR-003a**: Les deux listes DOIVENT s'intituler « Vous êtes le plus alignés » et « Vous êtes le moins alignés ». Le titre « Vous êtes d'accord » NE DOIT PAS être employé pour un sujet : un sujet peut être le premier de la liste à 45 %. Il convient à une question où les deux réponses vont dans le même sens.
- **FR-004**: Un sujet DOIT compter au moins deux questions répondues dont la position du candidat est connue, seuil actuel. L'ordre est : pourcentage exact, puis nombre de questions décroissant, puis ordre habituel.
- **FR-005**: En mode court, ces pourcentages par sujet DOIVENT être calculés comme en mode complet, pour l'affichage seulement. Le score global du mode court, qui regroupe les autres sujets, NE DOIT PAS changer.
- **FR-006**: Chaque sujet du résumé DOIT indiquer le nombre de questions sur lequel il repose et mener au détail de ces questions.
- **FR-007**: Les candidats non classés DOIVENT avoir le même résumé, sans rang ni score global, présentés par ordre alphabétique, avec le nombre de positions connues et le nombre requis.

#### Ce qui sépare les candidats

- **FR-008**: Pour deux candidats, le système DOIT lister au plus cinq questions répondues où leurs deux positions sont connues et différentes : écart décroissant, puis sujets clés d'abord, puis identifiant.
- **FR-009**: Chaque ligne DOIT montrer l'énoncé, la réponse du répondant, les deux positions et leurs sources, sans dire lequel a raison.

#### Classement serré et règles communes

- **FR-010**: Le message de classement serré DOIT s'afficher quand au moins un autre candidat est à cinq points affichés ou moins du premier.
- **FR-011**: Rien de cette spec NE DOIT modifier un score, un rang, la liste des questions ou le lien.
- **FR-012**: Ces règles DOIVENT figurer sur la page Méthodologie et s'appliquer de la même façon à tous.

### Key Entities

- **Résumé d'un candidat** : sujets clés, sujets les plus proches, sujets les moins proches, chacun avec pourcentage et nombre de questions. Dérivé, jamais enregistré.
- **Désaccord entre candidats** : question, deux positions, réponse du répondant, écart.

## Précisions apportées par le plan (2026-12-27)

Ces points complètent les exigences sans changer les décisions du propriétaire. Raisons et mesures : [research.md](research.md).

- **FR-003** : un sujet n'entre dans « Vous êtes le moins alignés » que si son pourcentage est inférieur à celui du dernier sujet de « Vous êtes le plus alignés ». Un même pourcentage n'apparaît donc jamais dans les deux listes.
- **FR-006** : une question liée à deux sujets compte dans les deux. La fiche la montre une fois et la signale dans l'autre sujet.
- **FR-007** : un candidat peut avoir assez de positions connues au total et trop peu sur les sujets clés. La raison affichée le dit, sans nombre requis.
- **FR-008** : le choix porte sur les candidats classés. Deux positions différentes ne sont pas toujours opposées : le texte ne parle pas de désaccord.
- **FR-009** : les sources de tous les candidats sont chargées ensemble, à l'approche de la section, pour que les requêtes ne révèlent pas les premiers candidats de la personne.
- **FR-010** : le nombre annoncé comprend le premier candidat.

## Conformité aux principes

| Principe | Vérification |
|---|---|
| I. Neutralité | Une règle unique ; aucune position supposée quand elle manque |
| II. Vie privée | Tout se calcule dans le navigateur ; lien et mesure d'audience inchangés |
| III. Cœur métier | Calculs purs et testés ; score inchangé |
| IV. Design system | Composants avec leurs états dans Storybook, utilisables à 320 px |
| V. Tests | Parcours avec candidats classés et non classés, dans les deux modes |
| VI. Internationalisation | Textes dans les fichiers de messages |
| VII. Simplicité | Aucun service, aucun nouvel écran |

## Success Criteria *(mandatory)*

- **SC-001**: 100 % des pourcentages du résumé sont égaux à ceux du détail du candidat.
- **SC-002**: 100 % des liens existants gardent leurs scores et leurs rangs.
- **SC-003**: Aucun sujet n'apparaît deux fois dans un résumé, sur 100 % des cas de test.
- **SC-004**: Au moins 4 personnes sur 5 citent, en moins de 30 secondes, un sujet qui les rapproche et un sujet qui les éloigne de leur premier candidat.
- **SC-005**: Au moins 4 personnes sur 5 expliquent pourquoi un candidat n'est pas classé.

## Assumptions

- Le seuil de 60 % reste inchangé (décision de la 009).
- La v9 est publiée après la livraison de la 016 et de la 017 (décision du propriétaire, 2026-12-27). Cette spec se développe et se teste sur la v8.
- Les mesures viennent de répondants simulés ; les parts varieront avec les vraies réponses.
- La maquette du résumé est sur la page de validation du 2026-12-26.
