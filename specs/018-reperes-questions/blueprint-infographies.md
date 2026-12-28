# Modèle des infographies

Une infographie explique **comment une chose marche ou ce qui changerait**. Elle montre des objets que l'on reconnaît, les relie et met les chiffres à leur place dans la scène. Un graphique montre seulement des valeurs. Si l'image reste compréhensible une fois les illustrations retirées, c'est un graphique et il faut la refaire.

Si une phrase suffit, il n'y a pas d'infographie.

## Construction commune

1. **Une question en titre**, ou un titre descriptif : « D'où vient l'électricité produite en France », « Combien d'années faut-il avoir passées en France pour y avoir droit ? ». Jamais une conclusion.
2. **Une scène principale** : deux à quatre objets illustrés, reliés par un flux, un chemin ou une comparaison.
3. **Les chiffres dans la scène**, en grand, à côté de l'objet qu'ils mesurent. Cinq au plus, sauf une comparaison de pays, qui montre les sept de la liste commune.
4. **Le lien avec la question posée** : ce que la mesure changerait, ou ce qu'elle laisse ouvert. Un contour en pointillé signale ce que la question ne précise pas.
5. **Une ligne de source** : périmètre, année, organisme, document et page.

## Six formes

| Forme | Ce qu'elle explique | Exemple |
|---|---|---|
| Flux | D'où cela vient, où cela va | Centrales, éoliennes et gaz reliés à une ville par des rubans proportionnels |
| Parcours | Combien de temps, ou dans quel ordre | Dix pages de calendrier par aide, avec la durée proposée encadrée |
| Mécanisme | Qui paie, qui décide, qui reçoit | Employeurs, État, protection sociale reliés par des flèches |
| Avant et après | Ce qui changerait | La même scène deux fois, seule la différence est mise en valeur |
| Quantités d'objets | Un écart de grandeur | Une pièce contre dix pour la même base de 100 € |
| Évolution illustrée | Depuis quand, vers quel objectif | Une scène à trois dates, l'objectif légal en repère |

Une infographie peut réunir deux formes, comme celle des cotisations. Le [tri](tri-questions.md) des 88 questions propose encore les anciens modèles (répartition, comparaison, échelle…). Il dit où une image peut aider ; la forme se choisit question par question avec ce tableau.

## Règles de neutralité

1. **Illustrations** : des objets et des lieux, jamais une personne reconnaissable, une origine, un drapeau de parti ou une expression de visage. Aucun objet inquiétant ou séduisant pour un seul des deux avis.
2. **Couleurs** : celles du site. Ni rouge et vert opposés, ni couleur de parti. Les étiquettes disent tout ce que dit la couleur.
3. **Proportions** : la taille d'un ruban ou le nombre d'objets suit la valeur. La valeur d'un objet est écrite (« une pièce représente environ 4 € »).
4. **Options ouvertes** : même taille, même contour, et toutes les options plausibles. Leur liste est relue avec les avis.
5. **Période** : la plus longue série disponible, ou depuis l'année fixée par la loi. Le choix est justifié dans le dossier de relecture.
6. **Pays** : France, moyenne de l'Union européenne, Allemagne, Espagne, Italie, Belgique, Pays-Bas. La liste est la même partout ; un pays sans donnée est nommé.

## Règles de lecture

- Lisible à 320 px en thèmes clair et sombre, sans défilement horizontal. Le texte est du vrai texte, jamais réduit avec l'image.
- Sur téléphone, la scène garde son ordre : les objets se rapprochent ou passent l'un sous l'autre.
- Une phrase et, pour les données chiffrées, un tableau donnent la même information aux lecteurs d'écran.
- Aucune animation nécessaire pour comprendre.
- Textes selon la [charte de rédaction](../../docs/charte-redaction.md).

## Bibliothèque d'illustrations

Un seul jeu d'illustrations, dessiné pour le site en SVG : formes pleines, trait de sol commun, trois couleurs au plus par objet, tirées des tokens. Premier lot, présent dans la maquette : centrale nucléaire, renouvelables, centrale à gaz, pylône, ampoule, ville, commerce, État, protection sociale, pièce, page de calendrier, trois aides sociales. Un objet déjà dessiné est toujours réemployé.

## Fiche à remplir avant de dessiner

```yaml
question: energie-reduire-part-nucleaire
question_du_lecteur: D'où vient l'électricité, et qu'est-ce qui change si la part du nucléaire baisse ?
forme: flux
scene: [centrale nucléaire, renouvelables, centrale à gaz, ville]
titre: D'où vient l'électricité produite en France
unite: "% de la production"
perimetre: France métropolitaine
donnees:                # valeur, libellé, source ; jamais de mémoire
  - { valeur: 68, libelle: nucléaire, calcul: "373,0 / 547,5 TWh", page: 8 }
  - { valeur: 27, libelle: renouvelables, page: 9 }
  - { valeur: 5, libelle: gaz et autres, calcul: reste, page: 9 }
source: { organisme: RTE, titre: "Bilan électrique 2025, principaux résultats", url: "https://assets.rte-france.com/prod/public/2026-02/Bilan-electrique-2025-principaux-resultats.pdf", anneeDonnees: 2025, consulteeLe: 2026-12-27 }
ce_que_la_question_laisse_ouvert: [renouvelables, gaz, achats à l'étranger, moindre consommation]
equivalent_texte: <une phrase>
relu_partisan:
relu_opposant:
```

## Étapes de production

1. **Choisir** : écrire la question du lecteur et décrire la scène en une phrase. Refuser si une phrase suffit.
2. **Sourcer** : ouvrir la source primaire, relever valeur, unité, périmètre et page. Un script vérifie que chaque valeur figure dans le document enregistré, ou se calcule à partir de lui.
3. **Dessiner** : assembler la scène avec la bibliothèque. Aucune image n'est générée par une IA : le texte et les proportions y sont peu fiables, et une correction demanderait de tout refaire.
4. **Contrôler** : couleurs et contrastes, 320 px, thèmes clair et sombre, lecteur d'écran.
5. **Relire** : un partisan contesterait-il le chiffre, la période, l'illustration ou la liste des options ? Un opposant ? Si oui, corriger ou retirer.
6. **Tester** : dix secondes d'affichage, puis « qu'as-tu appris ? ».

## Skills et outils

| Besoin | Skill ou outil | Usage |
|---|---|---|
| Essai rapide d'une scène | `mattpocock-skills:prototype` | Avant de fixer un composant |
| Palette, proportions, erreurs à éviter | `dataviz` | Contrôle des couleurs et des quantités. Ses formes de graphiques et ses titres qui concluent ne s'appliquent pas |
| Illustrations et composants | Storybook du projet, avec son addon d'accessibilité | Une entrée par illustration, une par forme |
| Recherche et vérification des sources | Méthode du skill `french-political-source-research`, adaptée | Le skill vise les positions des candidats ; il faut un volet pour les faits et les avis |
| Contrôle visuel | Navigateur intégré, Playwright | Étape 4 |
| Répétition fiable | Nouveau skill de projet `explication-neutre`, à créer avec `skill-creator` | Réunit ce modèle, la charte, la grille et la fiche. À écrire après validation du style |
