# Quickstart : validation de la 018

Détails : [contrat des données](contracts/donnees-et-controle.md), [contrat d'interface](contracts/ui-et-textes.md).

## Contrôles automatiques

Vitest se lance sans entrée standard.

```bash
pnpm lint && pnpm typecheck
```

```bash
pnpm data:validate && pnpm data:explanations --check && pnpm data:glossary --check
```

```bash
pnpm exec vitest run --project unit </dev/null
```

```bash
pnpm exec vitest run --project storybook --project storybook-sombre </dev/null
```

```bash
pnpm check:wording
```

```bash
pnpm build:e2e && pnpm e2e
```

Attendu :

- rejeu des versions 1 à 9 sans différence (SC-007) ;
- aucun jeu publié modifié : `git diff --stat origin/main -- public/data/versions public/data/versions.json` est vide ;
- en local, avec les documents enregistrés, tous les extraits et toutes les valeurs sont retrouvés (SC-005) ;
- aucune violation d'accessibilité, en clair et en sombre.

## Scénarios à parcourir

Dans le questionnaire puis dans les résultats, à 320 px et sur grand écran.

1. **Rien d'ouvert** : répondre à tout le questionnaire. Aucune requête vers `explanations.json`, même nombre de gestes qu'avant.
2. **Ouvrir et fermer** : choisir une réponse aux flèches, ouvrir l'explication, fermer avec la croix, Échap, l'appui à l'extérieur et le bouton. La réponse est gardée, la page n'a pas bougé et le focus revient sur le lien.
3. **Requêtes** : ouvrir trois explications. Une seule requête, identique d'une question à l'autre, et aucun évènement vers la mesure d'audience.
4. **Hors connexion** : couper le réseau avant la première ouverture. L'énoncé reste lisible, « Réessayer » fonctionne au retour du réseau.
5. **Question sans explication** : aucun lien, y compris pour les questions d'exemplarité.
6. **Référendum** : sur la v9, `democratie-champ-referendum-inchange` n'a pas de lien. Dans Storybook, l'explication de `democratie-referendum-tous-sujets` donne pour « d'accord » l'élargissement du référendum, et pour « pas d'accord » le maintien d'un cadre.
7. **Ancien lien** (v1 et v7) : mêmes scores et mêmes rangs, explication actuelle et sa date sur les questions qui en ont une.
8. **Lecteur d'écran** : l'énoncé est lu à l'ouverture, puis l'équivalent de l'infographie et les deux avis dans l'ordre.
9. **Contrôle** : retirer une source, puis une relecture, puis allonger un avis. `data:validate` échoue à chaque fois et nomme la question.

## Avec cinq personnes, d'opinions différentes

Sur la prévisualisation de la pull request de données, avec les 12 questions du pilote présentes dans la v9.

- SC-001 : assez d'éléments pour répondre ou passer.
- SC-002 : expliquer l'avis opposé au sien.
- SC-003 : dire si une explication paraît orientée, et laquelle.
- SC-004 : lire une explication, sources repliées, en moins de 30 secondes.
- US2 : regarder cinq infographies dix secondes chacune, puis dire ce qu'elles montrent.

Le bilan est écrit dans `data/relectures/`, sans nom ni opinion attribuée. L'extension aux autres questions en dépend.
