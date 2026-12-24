# Quickstart — validation de 015

Détails : [data-model.md](data-model.md), [contracts/](contracts/).

## Prérequis

Node 24, pnpm 12. Vitest se lance sans entrée standard (`</dev/null`).

```bash
pnpm install
```

## 1. Contrôles automatiques

Ces trois commandes sont indépendantes et peuvent tourner en parallèle.

```bash
pnpm lint && pnpm typecheck
```

```bash
pnpm exec vitest run --project unit src/core src/lib/results src/ui </dev/null
```

```bash
pnpm exec vitest run --project storybook --project storybook-sombre </dev/null
```

Attendu :
- `src/core/position` : exemples et propriétés du data-model § 2 ;
- rejeu des liens v1 à v8 inchangé ;
- 1 000 résultats simulés : point de la colonne = radar = fiche (SC-001) ;
- instantané du radar identique avec la sélection par défaut (SC-002) ;
- termes de pôle présents pour tous les sujets publiés ;
- palette : 21 paires distinguables, deux thèmes, quatre visions (FR-011) ;
- stories sans violation d'accessibilité, clair et sombre.

## 2. Parcours de bout en bout

```bash
pnpm build:e2e
```

```bash
pnpm e2e place radar measure results
```

| Parcours | Attendu |
|---|---|
| US1 | colonne par défaut ; cocher un quatrième candidat ; cinquième désactivé avec sa raison ; même sélection vue du dessus |
| US2 | 1, 2 puis 3 sujets ; quatrième désactivé ; à un sujet, un candidat à position inconnue garde sa ligne et se décoche ; tout retirer ramène la colonne et les mêmes candidats |
| US3 | un point ouvre la fiche ; cocher un nom ne l'ouvre pas ; fiche ouverte, un nom coché la remplace ; Échap la ferme |
| US4 clavier | tout le parcours sans souris, rotation comprise |
| US4 sans 3D | WebGL refusé : radar et tableaux, pas de bouton « Colonne », aucune erreur en console |
| US4 animations réduites | aucune image rendue sans action |
| 320 px, clair et sombre | aucun défilement horizontal, aucune violation axe |
| Mode court | radar des trois premiers, sans section ni fichier de scène demandé |
| Retour d'une fiche | candidats, sujets et vue retrouvés |
| Vie privée | aucune requête avec sujet, candidat ou réponse ; adresse inchangée (SC-008) |
| Chargement différé | sans défilement jusqu'à la section, aucun fichier de scène demandé (SC-006) |

## 3. Vérification visuelle

```bash
pnpm start:static
```

Ouvrir un lien de résultat en mode complet et comparer à la maquette v4 locale : colonne, vue du dessus, un,
deux et trois sujets, fiche ; en clair et en sombre ; à 320, 375 et 1 280 px. Quatre différences sont voulues :
la palette (research R7), dont l'ocre du répondant, le nombre de candidats placés (R6), les lignes gardées à un
sujet pour les positions inconnues (R6) et la troisième cause d'avertissement (R4). Ouvrir aussi une fiche et une comparaison,
dont les couleurs changent, et un lien en mode court, qui garde son radar.

## 4. Performance

À faire avant la fusion de la colonne, puis de nouveau après les vues croisées.

- Affichage du classement : médiane de 5 mesures, avant et après, écart de 5 % au plus (SC-006).
- Scène manipulable en moins de 3 s en 4G simulée ; au moins 30 images par seconde sur un téléphone réel
  de milieu de gamme (SC-007).

## 5. Test avec 5 personnes (propriétaire)

SC-003 et SC-004, consigné dans `data/relectures/` sans donnée personnelle ni réponse.
