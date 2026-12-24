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
