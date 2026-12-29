# Implementation Plan: Candidats déclarés au 28 décembre 2026

**Branch**: `019-candidats-declares` | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

## Summary

Ajouter les 20 personnes déclarées qui manquent, prouver chaque candidature, puis relever leurs positions dans les documents qu'on peut leur attribuer. Aucun code ne change : tout passe par les fichiers et les commandes existants.

## Technical Context

**Language/Version**: données YAML, scripts TypeScript du dépôt
**Primary Dependencies**: `pnpm data:source`, `data:votes`, `data:core`, `data:validate`, `data:review`
**Storage**: `data/corpus/`, `data/recherche/` ; textes des sources dans le cache local, jamais versionné
**Testing**: `pnpm data:validate`, suite unitaire, lint, types
**Constraints**: aucune extraction payante ; aucune donnée tirée d'un annuaire de candidats ; aucun fait judiciaire

## Constitution Check

- Sources : chaque valeur porte une citation retrouvée mot pour mot. Conforme.
- Neutralité : même critère d'entrée et mêmes règles de valeur pour tous. Conforme.
- Versions publiées : elles ne sont pas modifiées. Conforme.

## Décisions

| Sujet | Décision | Raison |
|---|---|---|
| Date de déclaration | Celle du document qui atteste le propos ; à défaut, le premier document daté | Une page sans date ne prouve pas quand la personne s'est déclarée |
| Programme de 2022 | Utilisé pour Jean Lassalle et le Parti animaliste, avec sa vraie date | Pas de programme 2027 accessible ; postérieur au 2022-01-01 |
| Votes | Ajoutés pour Olivier Becht, plafonnés à ±1 | Règle de la [spec 014](../014-votes-parlementaires/spec.md) |
| Relecture | Seconde lecture sans voir la valeur proposée, puis arbitrage au plus prudent | FR-007 |
| Publication | Hors de cette livraison | Décision séparée du propriétaire |

## Project Structure

```text
data/corpus/candidates.yaml              20 candidats
data/corpus/sources/<id>.yaml            sources
data/corpus/positions/<id>.yaml          positions
data/recherche/                          personnalités, preuves, journal
data/relectures/                         compte rendu de relecture
specs/019-candidats-declares/            spec, plan, tâches, candidatures
```
