# Mesures — 015 Votre place parmi les candidats

## Avant modification (T002, SC-006)

2026-12-23, commit `34d315a` (code d'avant la 015), `pnpm build` servi par `serve out`. MacBook Apple M3,
8 cœurs, macOS 15.8.3, Node 24.21.0, Chromium 158.0.8127.18 sans écran, 1 280 × 800, sans cache, réseau local.
Lien `v8-01` de `src/lib/results/replay-v8.fixture.json` (mode complet).

| Série | Durées jusqu'à la première ligne du classement (ms) | Médiane |
|---|---|---|
| 5 visites | 98, 90, 96, 94, 98 | 96 |
| 5 visites | 87, 96, 85, 108, 89 | 89 |
| 5 visites | 88, 99, 89, 88, 85 | 88 |
| 21 visites | de 85 à 95, une à 213 | **90** |
| 21 visites | de 85 à 101, une à 122 | **92** |

JavaScript transféré, compressé : **234,4 Ko** en 16 fichiers (233,0 Ko en 15 fichiers dans une série).

**Référence retenue** : 91 ms, moyenne des deux médianes de 21 visites. Seuil de SC-006 : 95 ms.

**Conditions** : aucun build ni test ne tournait pendant ces séries, processus relevés chaque demi-seconde. La
machine n'était pas inactive (navigateurs et enregistrement vidéo d'une autre session, charge de 15 à 22). Deux
autres séries de 21 (médianes 111 et 101 ms) sont écartées : des tests d'une autre session ont démarré pendant ce temps.

**Pour T048** : les médianes de 5 visites varient de 8 %, plus que l'écart de 5 % à détecter. Utiliser `--runs 21` et
alterner avec un build du commit `34d315a` mesuré le même jour, plutôt que de comparer à ces seules valeurs :

```bash
pnpm tsx scripts/results/measure-ranking.ts --runs 21
```

## Après la colonne (T048, SC-006 et SC-007)

2026-12-24, même machine, même Chromium, même lien `v8-01`. Build de la branche `015-colonne-3d` et build de `34d315a`, servis
en même temps par `serve`, mesurés en alternance. Aucun build ni test ne tournait, processus relevés chaque
demi-seconde ; indexation Spotlight en cours, charge de 7 à 11, d'où des durées plus longues que la veille pour les deux builds.

### Affichage du classement

| Série de 21 visites | Médiane (ms) | JavaScript transféré |
|---|---|---|
| `34d315a` | 131 | 234,4 Ko |
| colonne | 135 | 239,3 Ko |
| `34d315a` | 131 | 234,4 Ko |
| colonne | 135 | 239,3 Ko |

**SC-006 tenu** : +4 ms, soit **+3,1 %**, pour 5 % au plus. Les 4,9 Ko de plus couvrent les étapes 1 et 2 ; le moteur n'est
pas demandé tant que la section n'approche pas (vérifié aussi par `e2e/place.spec.ts`).

### Scène

`scripts/results/measure-scene.ts`, écran de 375 × 812, processeur ralenti quatre fois, 5 visites, de l'arrivée sur la section à la
première image de la colonne :

| Réseau simulé | Médiane | Extrêmes |
|---|---|---|
| 4G (9 Mbit/s, 170 ms) | **1,4 s** | 1,40 à 1,53 s |
| 4G lente (1,6 Mbit/s, 150 ms) | **1,9 s** | 1,94 à 1,96 s |

Moteur : **134,7 Ko** compressés en un fichier (environ 145 attendus). **Chargement de SC-007 tenu** (moins de 3 s).

La fluidité n'est pas mesurable ici, car Chromium sans écran dessine sans carte graphique : elle reste à relever
sur un vrai téléphone (T051). À refaire après les vues croisées.

## Après les vues croisées (T048 refait, SC-006 et SC-007)

2026-12-24, même machine, même Chromium, même lien `v8-01`. Build de la branche `015-vues-croisees` et build de `34d315a`, servis
en même temps, mesurés en alternance, 21 visites par série. Aucun build ni test ne tournait. Toutes les séries sont données.

### Affichage du classement

Première version, section rendue en même temps que le classement (charge de 13 à 3) :

| | Médianes des séries (ms) | Moyenne |
|---|---|---|
| `34d315a` | 132, 132, 132, 131, 132, 128 | 131,2 |
| vues croisées | 139, 136, 143, 137, 138, 135 | 138,0 |

Écart de **+5,2 %**, au-dessus des 5 % de SC-006. Correction : la section est rendue juste après le classement.

Version livrée (charge de 6 à 3) :

| | Médianes des séries (ms) | Moyenne | JavaScript transféré |
|---|---|---|---|
| `34d315a` | 131, 130, 133, 133, 129, 128 | 130,7 | 234,4 Ko |
| vues croisées | 125, 121, 130, 129, 121, 122 | 124,7 | 245,2 Ko |

**SC-006 tenu** : −6 ms, soit **−4,6 %**. Les 10,8 Ko de plus couvrent les étapes 1 à 3.

### Scène

`scripts/results/measure-scene.ts` sur la version livrée, mêmes conditions que plus haut :

| Réseau simulé | Médiane | Extrêmes |
|---|---|---|
| 4G (9 Mbit/s, 170 ms) | **1,4 s** | 1,39 à 1,52 s |
| 4G lente (1,6 Mbit/s, 150 ms) | **1,9 s** | 1,94 à 1,97 s |

Moteur : **135,7 Ko** compressés, 1 Ko de plus. **Chargement de SC-007 tenu** (moins de 3 s). La fluidité reste à relever sur un vrai
téléphone (T051), vues croisées comprises.

## Après la fiche (SC-006 et SC-007)

2026-12-24, même machine, même Chromium, même lien `v8-01`. Build de la branche `015-fiche` et build de `34d315a`, servis en même
temps, mesurés en alternance, 21 visites par série. Aucun build ni test ne tournait ; charge de 13 à 4. Toutes les séries sont données.

| | Médianes des séries (ms) | Moyenne | JavaScript transféré |
|---|---|---|---|
| `34d315a` | 84, 83, 82 | 83,0 | 234,3 Ko |
| fiche | 80, 79, 78 | 79,0 | 249,1 Ko |

**SC-006 tenu** : −4 ms, soit **−4,8 %**. Les 14,8 Ko de plus couvrent les étapes 1 à 4.

Scène, processeur ralenti quatre fois, 5 visites : **1,0 s** en 4G (0,95 à 1,02 s), **1,5 s** en 4G lente (1,51 à 1,53 s). Moteur :
**136,4 Ko** compressés. **Chargement de SC-007 tenu.** La fluidité reste à relever sur un vrai téléphone (T051).

## Vérification visuelle (T049)

2026-12-24, export statique, lien `v8-01`, Chromium. Captures à 320, 375 et 1 280 px, en clair et en sombre : colonne, un, deux et
trois sujets, chacun avec et sans fiche, et vue du dessus avec fiche. Un échantillon de chaque vue a été relu, et comparé à la maquette v4 locale (colonne et sa fiche).

| Écart relevé | Correction |
|---|---|
| Sur grand écran, fiche trop large : elle masquait la scène | largeur fixée par un token, `--place-sheet-width` |
| Fiche posée sur son point quand il est au milieu du cadre | 18rem au lieu de 20 ; elle passe du côté libre |
| Anneau de focus du titre sur la ligne du rang | espace ajouté |
| Terme de pôle coupé au milieu d'un mot à 320 px | coupure entre les mots seulement |
| Point de la fiche ouverte non repérable, contrairement à la maquette | point cerclé |

Différences gardées : celles du quickstart § 3, et « Rang 1 · score global 69 % » au lieu de « 1er sur 10, alignement 67 % », pour
reprendre les mots du reste du site. Fiche candidat, comparaison à quatre et mode court (1 280 px, clair) : nouvelle palette lisible,
formes et motifs inchangés.
