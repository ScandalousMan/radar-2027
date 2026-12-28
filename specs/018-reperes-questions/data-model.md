# Data Model: 018 « En savoir plus » sur une question

Aucun format de lien, aucun jeu publié et aucune entité du score ne change.

## Explication (`data/corpus/explications/<question>.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `question` | identifiant | question du corpus, égale au nom du fichier |
| `statement` | texte | identique à l'énoncé de la question |
| `pilot` | booléen | vrai pour les 13 questions du lot pilote |
| `status` | `draft` \| `reviewed` | seules les `reviewed` sont publiées |
| `author` | contributeur | |
| `checkedAt` | date | dernière vérification de toutes les sources |
| `sources` | liste de sources | identifiants uniques dans le fichier |
| `situation` | fait, facultatif | exactement un des deux : `situation` ou `infographic` |
| `infographic` | infographie, facultatif | |
| `disagree`, `agree` | avis | |
| `open` | texte | ce que la question ne précise pas |
| `skipReminder` | booléen | ajoute le rappel de passer la question quand la réponse dépend de ce point |
| `agreed` | liste de faits | admis par les deux avis, sous « Voir les sources » |
| `debated` | liste de faits | débattus, sous « Voir les sources » ; une position intermédiaire y figure |
| `checklist` | grille | chaque critère de la grille vaut `true` |
| `reviews` | liste de relectures | |

### Source

| Champ | Règle |
|---|---|
| `id`, `title`, `publisher`, `url`, `accessedAt` | obligatoires |
| `publishedAt` | obligatoire ; année, mois ou jour |
| `kind` | `officielle`, `institution` (avis consultatif, organisme de recherche), `defenseurs`, `presse` |
| `hash` | empreinte du document enregistré |

### Fait

`{ text, source, page?, excerpt, value?, unit?, scope?, year?, latestAvailable? }`. `unit`, `scope` et `year` sont obligatoires si `value` est présent. L'extrait n'est pas publié.

`latestAvailable: true` dit que la donnée annuelle suivante n'est pas encore parue : le fait reste à jour tant que `checkedAt` a moins de douze mois. Ce champ n'est pas publié.

### Avis

`{ text, sources: [{ source, page?, excerpt }], facts? }`. 25 mots au plus. Deux documents au moins, dont un de type `defenseurs`. Si le texte s'appuie sur un fait, `facts` le porte, avec les règles d'un fait.

### Relecture

| Champ | Valeurs |
|---|---|
| `role` | `neutralite`, `partisan`, `opposant`, `exterieure` |
| `by`, `at` | contributeur et date ; un contributeur différent par rôle, jamais l'auteur |
| `verdict` | `acceptee`, `a-corriger` |

## Infographie

| Champ | Règle |
|---|---|
| `title` | question ou description, jamais une conclusion |
| `scenes` | une ou deux scènes |
| `scope`, `year` | périmètre et année des données |
| `period` | pour une évolution : `{ from, reason: debut-de-serie \| fixee-par-la-loi }` |
| `openOptions` | facultatif : question et objets que l'énoncé laisse ouverts, tous de même taille |
| `missingCountries` | comparaison de pays : pays de la liste commune sans donnée, à nommer |
| `textEquivalent` | une phrase qui donne la même information |

Cinq chiffres au plus dans l'ensemble des scènes. Seule exception : une comparaison de pays en montre un par pays, donc jusqu'à sept, sans autre chiffre à côté (décision du propriétaire, 2026-12-28).

| Forme | Contenu |
|---|---|
| `flux` | `origins`, une à quatre (objet, libellé, valeur) ; `arrival` (objet, libellé, valeur) |
| `parcours` | `lines`, une à quatre (objet, libellé, durée actuelle `current`, effet) ; `scale` ; `proposed`, durée écrite dans l'énoncé, sans autre source |
| `mecanisme` | `steps`, deux à quatre étapes (objet, texte, valeur facultative), dans l'ordre |
| `avant-apres` | titres `before` et `after`, puis `items` : mêmes objets dans les deux scènes, avec leur état avant et après, et `state` à `inchange` ou `change` |
| `quantites` | objet répété et sa valeur `objectValue` ; `groups`, deux à quatre, ou jusqu'à sept pour une comparaison de pays (libellé, valeur, `country` pour une comparaison de pays) ; 30 objets au plus par groupe |
| `evolution` | `dates`, deux ou trois (année, objet, libellé, valeur) ; `legalTarget` facultatif |

Une **valeur** est `{ value, unit, source, page?, excerpt, latestAvailable? }`, ou `{ value, unit, computed: { op, terms, round } }` avec `op` parmi `part`, `reste`, `somme`, `difference`. `terms` est une liste de valeurs sourcées : deux pour `part` (a / b, en %) et `difference` (a − b) ; `reste` vaut 100 moins la somme des parts données.

Le compte des cinq chiffres comprend les valeurs des scènes, l'objectif légal et la durée proposée. Il ne comprend ni les termes d'un calcul ni la valeur d'un objet répété.

Les valeurs dessinées à l'échelle se comparent : origines d'un `flux` dans la même unité, groupes d'une scène `quantites` dans l'unité de l'objet, durées d'un `parcours` convertibles dans l'unité de l'échelle et comprises dedans.

Une **comparaison de pays** nomme toute la liste commune, dans `groups` ou `missingCountries` : `france`, `union-europeenne`, `allemagne`, `espagne`, `italie`, `belgique`, `pays-bas`.

## Grille (`data/corpus/explications-grille.yaml`)

Liste de `{ id, text }`, publiée sur la page Méthodologie :

| Identifiant | Critère |
|---|---|
| `both-would-sign` | Chaque avis pourrait être signé par les personnes qui le défendent. |
| `goal-not-fact` | Un avis est présenté comme un but ou une crainte, jamais comme un fait établi. |
| `same-care` | Les deux avis ont le même style, une longueur proche et autant de sources. |
| `no-added-condition` | L'explication n'ajoute aucune condition à la question. Elle signale ce qui reste ouvert. |
| `figures-in-context` | Chaque chiffre a son unité, son périmètre, son année et sa source. |
| `fair-period` | Une évolution commence au début de la série disponible ou à une date fixée par la loi. |
| `no-name-no-poll` | Aucun candidat, aucun parti et aucun sondage n'est cité. |
| `both-if-contested` | Si deux sources sérieuses se contredisent, l'explication donne les deux ou aucune. |

## Fichier publié (`public/data/explanations.json`)

`{ updatedAt, checklist, explanations }`, trié par identifiant. Chaque explication garde : question, date de vérification, situation ou infographie, deux avis, points ouverts, rappel, faits admis et débattus, sources avec page et dates. Ne sont pas publiés : extraits, empreintes, auteur, relectures, grille remplie.

Limite : 60 Kio pour le pilote.

## États

```text
draft → relectures neutralité, partisan, opposant acceptées
      → pilote : relecture extérieure acceptée
      → reviewed → publiée
```

Un changement de texte, de valeur ou de source ramène l'explication à `draft`. Une simple nouvelle vérification met à jour `checkedAt` et `accessedAt`.

## Question et explication

| Question | Explication | Lien affiché |
|---|---|---|
| dans la version affichée | publiée | oui |
| dans la version affichée | absente | non |
| active, dans aucune version (`democratie-referendum-tous-sujets` avant la v10) | publiée | nulle part, puis dès sa version |
| retirée, présente dans d'anciennes versions | publiée avant le retrait | sur les anciens liens seulement |
| bloc d'exemplarité | jamais | non |
