# Feature Specification: Résultats comparables d'un mode à l'autre et plus lisibles

**Feature Branch**: `017-resultats-comparables`

**Created**: 2026-12-24

**Status**: Draft

**Input**: Premiers retours d'utilisateurs (2026-12-24, tableau complet dans la [016](../016-textes-clairs/spec.md)) : le mode complet écarte des candidats faute de données, dont les deux premiers obtenus la veille ; les résultats ne semblent pas départager les candidats.

## Vocabulaire

- **Questions communes** : les questions du mode court de la version (36 en v8), identiques pour tout le monde (013).
- **Classement complet** : classement actuel du mode complet, sur toutes les questions du mode.
- **Classement commun** : classement calculé sur les seules questions communes, avec les règles du mode court.

## Contexte

### Pourquoi des candidats disparaissent

Un candidat est classé si sa position est connue sur au moins 60 % des questions répondues. Les questions communes sont les mieux documentées ; le mode complet, avec 84 questions en v8, en ajoute une cinquantaine, moins documentées. Pour une personne qui répond à tout en v8, le mode court classe 14 candidats et le mode complet 10 (médianes).

Quatre candidats sont classés en court et pas en complet : François Asselineau, Delphine Batho, Raphaël Glucksmann et Édouard Philippe. Dans une simulation de 4 000 répondants proches d'un candidat tiré au hasard, au moins un des deux premiers du mode court disparaît du mode complet dans 59 % des cas. Le retour reçu décrit donc un cas fréquent.

### Solutions comparées (v8, une personne qui répond à tout)

| Solution | Candidats classés en complet (médiane) | Pour | Contre |
|---|---|---|---|
| **A. Ajouter le classement commun au mode complet** (proposée) | 10, plus 14 sur les questions communes | Seuil et formule inchangés ; tous comparés sur la même base ; le détail reste | Deux classements à expliquer |
| B. Réduire le mode complet à 3 questions par thème (54) | 13 | Un seul classement ; questionnaire plus court | 30 questions en moins ; un candidat manque encore |
| C. Abaisser le seuil de 60 à 55 % | 13 (couverture seule) | Changement minime | Score moins fiable ; revient sur une décision de la 009 |
| D. Afficher un score « indicatif » sous le seuil | 17 | Personne n'est écarté | Des scores calculés sur des questions différentes sembleraient comparables |
| E. Trouver les positions manquantes | 12 avec les positions déjà relues (v9 à blanc) | Règle le fond | Lent ; certaines positions n'existent pas |

A est proposée parce qu'elle garde tous les candidats comparables sans toucher aux règles. E se poursuit en parallèle.

### Pourquoi les scores paraissent serrés

- Les réponses neutres rapprochent de tout le monde : traité en 016.
- **Choisir des questions plus clivantes n'apporte presque rien.** Dans une simulation du mode court, placer le pouvoir discriminant avant la couverture fait passer l'écart entre le premier et le dernier de 51 à 53 points, mais ne laisse que 12 candidats classés au lieu de 14. Le choix des questions reste donc inchangé.
- **Étirer les pourcentages serait trompeur** : l'écart affiché ne correspondrait plus à l'accord réel. Écarté.
- Reste l'affichage : la page montre des pourcentages, et peu ce qui sépare les candidats.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Retrouver en mode complet les candidats du mode court (Priority: P1)

En tant que répondant du mode complet, je vois aussi un classement calculé sur les questions communes, pour comparer les candidats que le classement complet ne peut pas classer.

**Why this priority**: c'est le retour le plus gênant ; un candidat classé premier la veille disparaît sans explication suffisante.

**Independent Test**: répondre au mode court, puis au mode complet avec les mêmes réponses et les mêmes sujets, et comparer le classement commun au résultat du mode court.

**Acceptance Scenarios**:

1. **Given** un candidat sous le seuil en mode complet mais pas sur les questions communes, **When** les résultats s'affichent, **Then** il figure au classement commun, avec son rang et son score sur cette base.
2. **Given** les mêmes réponses et les mêmes sujets dans les deux modes, **When** on compare le classement commun au résultat du mode court, **Then** scores, rangs et candidats sont identiques.
3. **Given** un candidat classé dans les deux classements, **When** ses deux scores diffèrent, **Then** chacun indique le nombre de questions sur lequel il repose.
4. **Given** un candidat sous le seuil sur les deux bases, **When** les résultats s'affichent, **Then** il reste en « Données insuffisantes », avec le nombre de positions connues et le nombre qu'il faudrait.
5. **Given** aucun candidat ajouté par le classement commun, **When** les résultats s'affichent, **Then** ce classement n'est pas montré.

---

### User Story 2 - Voir ce qui sépare mes premiers candidats (Priority: P2)

En tant que répondant, je vois les questions sur lesquelles mes candidats les plus proches s'opposent, avec ma réponse, pour me départager moi-même.

**Why this priority**: c'est la réponse directe à « un peu de chaque candidat ». Elle s'appuie sur des positions sourcées plutôt que sur un pourcentage.

**Independent Test**: prendre un résultat, relever à la main les plus grands écarts entre les deux premiers candidats, et comparer avec la liste affichée.

**Acceptance Scenarios**:

1. **Given** au moins deux candidats classés, **When** la section s'affiche, **Then** elle compare les deux premiers et montre au plus cinq questions, de leur plus grand désaccord au plus petit, avec la réponse du répondant et la source de chaque position.
2. **Given** la section, **When** le répondant choisit deux autres candidats, **Then** la même règle s'applique à eux.
3. **Given** deux candidats sans désaccord sur les questions répondues, **When** la section s'affiche, **Then** elle le dit au lieu de montrer une liste vide.

---

### User Story 3 - Lire honnêtement un classement serré (Priority: P3)

En tant que répondant, je suis averti quand l'écart entre candidats est trop faible pour que leur ordre compte.

**Why this priority**: un rang donne une impression de précision que quelques points ne justifient pas.

**Independent Test**: ouvrir un résultat où trois candidats tiennent en cinq points et un autre où le premier a dix points d'avance.

**Acceptance Scenarios**:

1. **Given** des candidats à cinq points ou moins du premier, **When** le classement s'affiche, **Then** un message indique leur nombre et dit que leur ordre peut changer avec une ou deux réponses.
2. **Given** tous les candidats classés entre 40 et 59 %, **When** le classement s'affiche, **Then** un message dit que les réponses ne rapprochent nettement d'aucun candidat, sans présenter ce résultat comme une erreur.

### Edge Cases

- **Liens de versions antérieures** : en v8, une des 36 questions communes manque à la liste complète. Le classement commun n'existe donc qu'à partir de la première version qui applique FR-002 ; les anciens liens s'affichent comme avant.
- **Questions communes passées** : le seuil s'applique aux questions communes répondues, comme en mode court.
- **Ex æquo aux deux premières places** : les candidats comparés sont pris dans l'ordre affiché ; le répondant peut en changer.
- **Position inconnue chez l'un des deux** : la question n'est pas présentée comme un désaccord.
- **Les deux classements donnent un premier différent** : les deux sont montrés sans que l'un soit dit plus juste ; le texte rappelle leur base.

## Requirements *(mandatory)*

### Functional Requirements

#### Classement commun

- **FR-001**: En mode complet, la page de résultats DOIT présenter, après le classement complet, un classement commun dès qu'il classe au moins un candidat de plus.
- **FR-002**: À partir de la première version qui déclare cette règle, la liste du mode complet DOIT contenir toutes les questions communes. Les listes des versions antérieures NE DOIVENT PAS changer.
- **FR-003**: Le classement commun DOIT porter sur **tous** les candidats, avec les règles du mode court : même seuil de 60 %, même pondération, même plafond, mêmes ex æquo.
- **FR-004**: Les deux classements NE DOIVENT jamais être fusionnés, triés ensemble ni combinés en un score unique. Chacun DOIT afficher le nombre de questions sur lequel il repose.
- **FR-005**: Pour chaque candidat non classé, le système DOIT indiquer les positions connues, le nombre requis et le nombre manquant, sans supposer la raison de l'absence.
- **FR-006**: Le classement commun DOIT se déduire du lien existant, sans information ajoutée au lien.

#### Ce qui sépare les candidats

- **FR-007**: Pour deux candidats, le système DOIT lister au plus cinq questions répondues où leurs deux positions sont connues et différentes. L'ordre est : écart entre les deux positions décroissant, puis sujets clés d'abord, puis identifiant.
- **FR-008**: Chaque ligne DOIT montrer l'énoncé, la réponse du répondant, les deux positions et l'accès à leurs sources, sans dire lequel des candidats a raison.
- **FR-009**: Cette liste NE DOIT modifier aucun score ni aucun rang.

#### Classement serré

- **FR-010**: Le message de classement serré DOIT s'afficher quand au moins un autre candidat est à cinq points affichés ou moins du premier.
- **FR-011**: Les règles de FR-001 à FR-010 DOIVENT être décrites sur la page Méthodologie et s'appliquer de la même façon à tous les candidats.

### Key Entities

- **Classement commun** : base de questions, candidats classés avec score et rang, candidats non classés avec positions manquantes. Dérivé, jamais enregistré.
- **Désaccord entre candidats** : question, deux positions, réponse du répondant, écart.

## Conformité aux principes

| Principe | Vérification |
|---|---|
| I. Neutralité | Une règle unique pour tous ; aucun candidat ajouté à la main ; aucune position supposée quand elle manque |
| II. Vie privée | Tout se calcule dans le navigateur ; le lien ne change pas ; aucun champ de mesure ajouté |
| III. Cœur métier | Calculs purs et testés ; règle de liste versionnée ; anciens liens inchangés |
| IV. Design system | Composants avec leurs états dans Storybook, utilisables à 320 px |
| V. Tests | Parcours complet avec et sans classement commun |
| VI. Internationalisation | Textes dans les fichiers de messages |
| VII. Simplicité | Aucun service ; la solution D, plus complexe à expliquer, est écartée |

## Success Criteria *(mandatory)*

- **SC-001**: Pour des réponses et des sujets identiques, 100 % des candidats classés en mode court le sont aussi dans l'un des deux classements du mode complet.
- **SC-002**: Le classement commun est identique au résultat du mode court dans 100 % des cas de test.
- **SC-003**: 100 % des liens des versions antérieures donnent les mêmes listes, scores et rangs qu'avant.
- **SC-004**: Au moins 4 personnes sur 5 expliquent pourquoi un candidat figure au classement commun et pas au classement complet.
- **SC-005**: Au moins 4 personnes sur 5 citent une question qui sépare leurs deux premiers candidats après avoir vu leurs résultats.

## Assumptions

- Le seuil de 60 % reste inchangé (décision de la 009).
- Les questions communes sont moins nombreuses : leur classement couvre plus de candidats, mais repose sur moins de réponses. Le texte le dit.
- La 011 prévoit aussi une nouvelle règle de version : le plan devra fixer l'ordre des deux.
- Les simulations utilisent des répondants fictifs. Les parts mesurées varieront avec les vraies réponses et les prochaines versions.

## Décisions attendues du propriétaire

1. **Solution A ou B** : A est proposée. B est préférable si un seul classement compte plus que le détail du mode complet.
2. **Écart d'un classement serré** (FR-010) : cinq points proposés.
