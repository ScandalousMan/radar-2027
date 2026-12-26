# Modèle des infographies

Une infographie répond à une seule question du lecteur : combien, depuis quand, par rapport à qui, qu'est-ce qui changerait, dans quel ordre. Si une phrase suffit, il n'y a pas d'infographie.

## Six modèles

| Modèle | Question du lecteur | Forme | Questions concernées |
|---|---|---|---|
| Avant et après | Qu'est-ce qui changerait ? | Deux cadres : règle actuelle, règle proposée. Seule la différence est mise en valeur | 24 |
| Répartition | De quoi est fait le total ? | Une barre empilée, cinq parts au plus, étiquettes sur la barre | 15 |
| Évolution | Depuis quand, dans quel sens ? | Une courbe, première et dernière valeurs écrites, objectif légal en repère | 11 |
| Comparaison | Et ailleurs, ou pour les autres cas ? | Barres horizontales triées, ou deux cadres pour des catégories sans chiffre | 9 |
| Étapes | Comment cela se passe ? | Trois à cinq étapes numérotées ; l'étape visée est encadrée | 9 |
| Échelle | Ce seuil est-il haut ou bas ? | Un axe avec le niveau actuel et le seuil de l'énoncé | 6 |

## Règles

1. **Titre descriptif** : « Production d'électricité en France par source, 2025 », jamais une conclusion comme « La France dépend trop du nucléaire ». Les guides de graphiques conseillent souvent un titre qui conclut ; ici, la neutralité l'interdit.
2. **Zéro visible** sur les barres. Une courbe dont l'axe ne part pas de zéro le signale.
3. **Un seul axe de valeurs** par infographie.
4. **Période** : la plus longue série disponible, ou depuis l'année fixée par la loi. Le choix est justifié dans le dossier de relecture.
5. **Pays** : France, moyenne de l'Union européenne, Allemagne, Espagne, Italie, Belgique, Pays-Bas. La liste est la même partout ; un pays sans donnée est nommé.
6. **Couleurs** : palette du site, contrôlée pour les daltonismes. Ni rouge et vert opposés, ni couleur de parti. Les étiquettes disent tout ce que dit la couleur.
7. **Ligne de source** sous l'image : organisme, titre, année des données, date de consultation, unité et périmètre.
8. **Équivalent texte** : une phrase, et un tableau pour les données chiffrées.
9. **Taille** : lisible à 320 px, sans défilement horizontal ni animation nécessaire.
10. **Pas de décor** : ni photo, ni pictogramme de personne, ni drapeau.

## Fiche à remplir avant de dessiner

```yaml
question: energie-reduire-part-nucleaire
question_du_lecteur: D'où vient l'électricité produite en France ?
modele: repartition
titre: Production d'électricité en France par source, <année>
unite: "% de la production"
perimetre: <métropole ou France entière, production nette ou brute>
donnees: []            # valeur, libellé, source ; jamais de mémoire
source: { organisme: , titre: , url: , page: , anneeDonnees: , consulteeLe: }
equivalent_texte: <une phrase>
ce_que_l_image_ne_dit_pas: <une phrase>
relu_partisan:
relu_opposant:
```

## Étapes de production

1. **Choisir** : la question du lecteur, puis le modèle. Refuser l'infographie si une phrase suffit.
2. **Sourcer** : ouvrir la source primaire, relever valeur, unité, périmètre et page. Un script vérifie que chaque valeur figure dans le document enregistré.
3. **Dessiner** : le composant du site trace l'image à partir de la fiche. Aucune image n'est générée par une IA : le texte et les proportions y sont peu fiables, et une correction demanderait de tout refaire.
4. **Contrôler** : couleurs et contrastes, 320 px, thèmes clair et sombre, lecteur d'écran.
5. **Relire** : un partisan contesterait-il le choix du chiffre, de la période ou du périmètre ? Un opposant ? Si oui, corriger ou retirer.
6. **Tester** : dix secondes d'affichage, puis « que dit cette image ? ».

## Skills et outils

| Besoin | Skill ou outil | Usage |
|---|---|---|
| Choix de la forme, palette, anti-modèles | `dataviz` | Étapes 1, 3 et 4. Son script contrôle la palette ; ses titres qui concluent ne s'appliquent pas |
| Composants et états | Storybook du projet, avec son addon d'accessibilité | Un composant par modèle |
| Essai rapide d'un modèle | `mattpocock-skills:prototype` | Avant de fixer les six composants |
| Recherche et vérification des sources | Méthode du skill `french-political-source-research`, adaptée | Le skill vise les positions des candidats ; il faut un volet pour les faits et les avis |
| Contrôle visuel | Navigateur intégré, Playwright | Étape 4 |
| Répétition fiable | Nouveau skill de projet `explication-neutre`, à créer avec `skill-creator` | Réunit ce modèle, la grille et la fiche. À écrire après deux questions faites à la main |
