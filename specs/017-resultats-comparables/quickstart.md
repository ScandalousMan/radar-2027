# Quickstart : validation de la 017

Détails : [contrat du cœur](contracts/core-summary.md), [contrat d'interface](contracts/ui-et-textes.md).

## Contrôles automatiques

Vitest se lance sans entrée standard.

```bash
pnpm lint && pnpm typecheck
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

- rejeu des versions 1 à 8 sans différence, fixtures non modifiées (SC-002) ;
- pour chaque candidat des parcours, pourcentages du résumé égaux à ceux de la fiche (SC-001) ;
- aucun sujet en double (SC-003) ;
- aucune violation d'accessibilité, en clair et en sombre ;
- aucun fichier de `public/data` modifié : `git diff --stat origin/main -- public/data` est vide.

## Scénarios à parcourir

Sur la v8, dans les deux modes, à 320 px et sur grand écran.

1. **Résumé** : comparer trois candidats du classement avec leur fiche. Mêmes sujets, mêmes pourcentages, mêmes nombres de questions.
2. **Ouvrir un sujet** : le toucher dans le résumé. La fiche s'ouvre sur ses questions, y compris celles qui sont écrites sous un autre sujet. Le retour ramène au sujet touché et l'adresse n'a pas changé.
3. **Non classés** : ordre alphabétique, nombre de positions connues et requises, aucun rang ni score global. En mode court, trouver un candidat au-dessus du seuil mais sans données sur les sujets clés : le texte parle des sujets clés.
4. **Ce qui sépare** : relever à la main les plus grands écarts entre les deux premiers et les comparer à la liste. Choisir deux autres candidats.
5. **Requêtes** : dans l'onglet Réseau, la section charge un fichier par candidat de la version, dans le même ordre pour deux liens différents. Rien n'est chargé tant que l'on reste en haut de page.
6. **Sans réseau après le classement** : les positions restent affichées, les sources proposent de recharger.
7. **Classement serré** : un lien où trois candidats tiennent en cinq points, un autre où le premier a dix points d'avance, un troisième où tous sont entre 40 et 59 %.
8. **Ancien lien** (v1 et v7) : mêmes scores et mêmes rangs qu'avant, avec le nouveau résumé.
9. **Clavier et lecteur d'écran** : passer d'un candidat à l'autre par les titres, ouvrir et fermer les autres sujets, changer de paire.

## Avec cinq personnes

SC-004 et SC-005 : citer un sujet qui rapproche et un sujet qui éloigne du premier candidat en moins de 30 secondes, puis expliquer pourquoi un candidat n'est pas classé.
