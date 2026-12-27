# Quickstart : validation de la 016

Détails : [contrat](contracts/ui-et-textes.md), [data-model.md](data-model.md).

## Contrôles automatiques

Indépendants, à lancer en parallèle si la machine le permet. Vitest se lance sans entrée standard.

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
pnpm data:validate && pnpm data:glossary --check
```

```bash
pnpm build:e2e && pnpm e2e
```

Attendu :

- rejeu des liens de toutes les versions publiées sans différence (SC-004) ;
- nombres de l'écran du mode égaux à `ranked.byTriple` du rapport de couverture, pour les 816 combinaisons de trois sujets (SC-005) ;
- contraste du trait et stories sans violation d'accessibilité, en clair et en sombre ;
- aucun mot écarté hors des exceptions.

## Scénarios à parcourir

1. **Sujets** : choisir trois sujets. L'explication dit que les sujets clés comptent trois fois plus et ce que fait un désaccord.
2. **Mode** : chaque carte indique le nombre de candidats classés. Revenir changer un sujet et vérifier que les nombres suivent.
3. **Première question** : « Neutre » est au milieu, « Sans avis, passer la question » en dessous, et l'aide explique la différence.
4. **Terme défini** : il est surligné. Il s'ouvre au toucher, au clavier et au survol, y compris quand il est coupé sur deux lignes à 320 px.
5. **Reprise** : commencer un questionnaire avant la mise à jour, puis le reprendre après. Les réponses sont identiques.
6. **Résultats** : l'en-tête reprend la règle des sujets clés avec les mêmes mots et explique 100, 50 et 0 %.
7. **Confidentialité** : comparer l'ancienne et la nouvelle page, information par information.

## Avec cinq personnes

SC-001, SC-002 et SC-006 : effet des sujets clés, choix de « Sans avis » pour une question non comprise, terme surligné reconnu comme ouvrable.
