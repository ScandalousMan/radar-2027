# Implementation Plan: Votes parlementaires comme source de positions

**Branch**: `014-votes-parlementaires` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

## Summary

Une commande locale, `pnpm data:votes`, lit les archives officielles des scrutins et liste les votes nominatifs d'un candidat sur un sujet. Elle ne produit que des **pistes**. Les positions suivent le circuit existant : lecture de la page officielle, source enregistrée par `data:source fetch`, brouillon, relecture. L'affichage du vote du groupe vient ensuite, sans toucher au score.

## Décisions techniques

- **R1, archives plutôt que pages** : trois fichiers ZIP (52 Mo) au lieu de plus de 19 000 pages. Cache local `.cache/scrutins/`, avec date et empreinte ; jamais versionné ni publié.
- **R2, aucune dépendance** : lecture ZIP de quelques dizaines de lignes sur `node:zlib`. Un index local, reconstruit si l'archive ou les identifiants changent, ramène une recherche à environ 1 s.
- **R3, identité** : champ facultatif `assembleeId` dans `candidates.yaml`, relevé sur une page de scrutin. La recherche n'utilise jamais un nom (trois députés s'appellent Roussel).
- **R4, sens du vote** : la commande signale les suppressions, les rejets et les mises au point. Elle ne propose jamais de valeur : seul un lecteur peut dire ce qu'un vote signifie pour l'énoncé.
- **R5, plafond ±1** : règle de validation `VOTE-CAP`. Une position `reviewed` à ±2 dont toutes les sources sont des pages de scrutin est refusée. Elle est introduite avec les corrections du lot B, sinon elle bloquerait la CI sur les sept positions existantes.
- **R6, groupe** : la répartition du groupe est publiée dans le fichier détail du candidat, jamais dans `main.json`. Le score ne lit que `main.json` : la séparation est donc structurelle.

## Constitution Check

| Principe | État |
|---|---|
| I. Neutralité et traçabilité | ✅ source officielle, mêmes critères pour tous, effet sur l'écart entre candidats mesuré (FR-010) |
| II. Vie privée | ✅ aucun appel depuis le site |
| III. Cœur pur | ✅ cœur inchangé |
| IV. Design system | ✅ lot C : extension de `PositionEvidence`, avec story |
| V. Tests et CI | ✅ tests sur archives fictives, sans réseau |
| VI. i18n | ✅ lot C : chaînes dans `fr.json` |
| VII. Simplicité | ✅ aucune dépendance, aucun service |

Les positions passent par une PR de données distincte du code.
