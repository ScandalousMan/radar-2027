# Implementation Plan: Banque cœur de 100 questions renseignées pour tous les candidats

**Branch**: `010-banque-coeur` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

## Summary

Trois étapes, dans l'ordre demandé par le propriétaire.

1. **Sujets débattus (US1, données)** : un agent de recherche repère les sujets abordés par au moins 9 candidats déclarés en 2025-2026 et les compare aux 310 questions. Les sujets nouveaux deviennent des questions `draft` dans `data/corpus/questions/<thème>.yaml`. Le dossier `data/relectures/2026-12-05-sujets-debattus.md` est relu puis les questions sont activées.
2. **Banque cœur et rapport (US2, US3, code)** : nouveau fichier de corpus facultatif `data/corpus/banque-coeur.yaml`, une bibliothèque `scripts/data/lib/core-bank.ts` (proposition déterministe, états des paires, missions), une commande `pnpm data:core` (`propose`, `report`) et une règle `CORE` dans `data:validate` (forme de la liste, rapport à jour).
3. **Campagne (US4, données)** : les missions du rapport sont confiées à l'orchestrateur 008 par lots, candidats les moins couverts d'abord. Les preuves sont converties en positions `draft`, relues, puis le rapport est régénéré.

Sélection, score, codec, publication et site ne changent pas (FR-007).

## Technical Context

**Language/Version**: TypeScript 5.9 strict, Node 24, pnpm 12 (inchangé)
**Primary Dependencies**: aucune nouvelle (Zod, yaml, Vitest)
**Storage**: `data/corpus/banque-coeur.yaml` (nouveau) ; `data/reports/banque-coeur.{json,md}` (versionnés) ; `data/reports/banque-coeur-proposition.md` (versionné, trace de la proposition) ; journaux et preuves 008 ; dossiers `data/relectures/`
**Testing**: Vitest (`</dev/null`). Proposition : déterminisme, 4 enjeux par thème, unicité des enjeux, taille. États des paires : renseignée / en relecture / épuisée / ouverte, exclusifs. Ordre des missions. Règle `CORE` : une fixture par défaut (question inconnue, `draft`, enjeu en double, thème < 4, taille hors bornes, rapport périmé).
**Target Platform**: scripts locaux et CI (`data:validate`)
**Performance Goals**: `data:core report` < 5 s ; règle `CORE` < 1 s
**Constraints**: CI sans cache des sources → le rapport et la règle calculent la position connue **sans cache** (relue, valeur dans l'échelle, source et citation présentes), pour être identiques en local et en CI. Le rapport JSON ne porte pas de date de génération (fraîcheur comparée à l'octet près, hors date).
**Scale/Scope**: 100 questions × 17 candidats = 1 700 paires ; ~500 positions manquantes ; campagne par lots de 5 à 8 missions.

## Constitution Check

| Principe | Vérification | Statut |
|---|---|---|
| I. Neutralité et traçabilité | Nouvelles questions : grille de neutralité, `draft` puis relecture. Positions de campagne : sources primaires, preuves 008, `draft` puis relecture ; aucune imputation de parti, agrégateur refusé (`SRC-AGGREGATOR`). Même objectif et même ordre pour tous les candidats (ordre de mission par couverture, pas par camp). | ✅ |
| II. Vie privée | Aucun effet sur le site. | ✅ |
| III. Cœur pur | `src/core` intouché ; la banque cœur vit dans les scripts de données. | ✅ |
| IV. Design system | Sans objet (aucune UI). | ✅ |
| V. Tests et CI | Une règle = un fichier = un test = des fixtures ; `pnpm verify` avant PR. | ✅ |
| VI. i18n | Sans objet (rapports en français, comme 009). | ✅ |
| VII. Simplicité | Un fichier de corpus, une lib, une commande, une règle ; réutilise `searchedPairs` (009) et `allPositions`. | ✅ |
| Flux | Spec → plan → tasks avant implémentation (demande du propriétaire). PR de code + données US1 sur `010-banque-coeur` ; une PR de données par lot de campagne. | ✅ |

## Décisions (recherche)

- **R1 — Liste nommée plutôt que dérivée** : une banque calculée à chaque fois bougerait avec la couverture et ne serait pas un engagement. Elle est proposée par règle, puis figée par revue de code ; les écarts à la proposition sont consignés.
- **R2 — Position connue sans cache** : la règle tourne en CI sans `.cache/sources`. `isKnown` sans cache = relue + échelle + source + citation. Les positions relues ont toutes été vérifiées au cache lors de la relecture : l'écart avec la définition locale est nul en pratique et n'a pas d'effet sur la fraîcheur.
- **R3 — Épuisée** : réutilise `searchedPairs` de `lib/gaps.ts` (lacunes `NOT_FOUND` / `NO_PERSONAL_POSITION` d'un journal 008 portant candidat et question). « En relecture » prime sur « épuisée ».
- **R4 — Ordre des missions** : couverture cœur du candidat croissante, puis, dans une mission, écart à l'objectif croissant (questions à 13 avant celles à 5), puis identifiant. Candidat × thème, comme 009.
- **R5 — Constantes** : `CORE_SIZE = 100`, `CORE_SIZE_TOLERANCE = 4`, `CORE_MIN_PER_THEME = 4`, `CORE_TARGET = 14` dans `lib/core-bank.ts` ; l'objectif s'exprime en candidats déclarés (14/17), recalculé si ce nombre change (`target = ceil(0.8 × declared)` = 14 pour 17).

## Data model

### `data/corpus/banque-coeur.yaml`

```yaml
# Banque cœur (spec 010) : questions que le projet s'engage à renseigner pour tous les candidats déclarés.
- question: economie-...      # id d'une question active
  addedAt: 2026-12-05
  # removedAt: 2027-01-10     # facultatif, avec reason
  # reason: question retirée du corpus
```

Schéma Zod strict `CoreBankEntrySchema` ; chargé facultativement dans `corpus.coreBank`.

### Rapport `data/reports/banque-coeur.json`

```text
{
  declared: number, target: number, size: number,
  atTarget: number,                       // questions à c_q ≥ target
  saturated: number,                      // c_q + épuisées = declared, sous l'objectif
  distribution: { [c_q]: count },
  candidates: [{ id, known, review, exhausted, open }],     // tri par known croissant
  questions: [{ id, theme, coverage, review, exhausted, open }],
  pairs: [{ question, candidate, state: 'known'|'review'|'exhausted'|'open', journal? }],
  missions: [{ candidate, theme, questions: [id] }]
}
```

Le `.md` reprend : résumé, distribution, tableau des candidats, missions numérotées.

## Contrats de commande

- `pnpm data:core propose [--write]` : calcule la proposition (FR-005), écrit `data/reports/banque-coeur-proposition.md` (liste par thème, c_q, écarts avec la liste en vigueur) ; `--write` écrit `banque-coeur.yaml` si absent (refus s'il existe).
- `pnpm data:core report` : écrit `data/reports/banque-coeur.{json,md}` ; échoue si la liste est absente.
- Règle `CORE` (si `banque-coeur.yaml` existe) : erreurs FR-006 ; erreur `rapport périmé` si `banque-coeur.json` absent ou différent du calcul.

## Project Structure

```text
specs/010-banque-coeur/          spec.md, plan.md, tasks.md, demande.md, checklists/
data/corpus/banque-coeur.yaml    (nouveau)
data/corpus/questions/*.yaml     (nouvelles questions US1)
data/reports/banque-coeur.{json,md}, banque-coeur-proposition.md
data/relectures/2026-12-05-sujets-debattus.md, 2026-12-05-banque-coeur.md
scripts/data/core.ts             (nouvelle commande)
scripts/data/lib/core-bank.ts (+ .test.ts)
scripts/data/lib/schema/core-bank.ts
scripts/data/lib/rules/CORE.ts (+ .test.ts)
data/fixtures/violations/CORE-*/ (fixtures)
```

## Complexity Tracking

Aucune dérogation.
