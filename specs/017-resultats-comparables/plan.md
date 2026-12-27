# Implementation Plan: Un seul classement, des fiches qui montrent les accords et les désaccords

**Branch**: `017-resultats-comparables` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/017-resultats-comparables/spec.md`, validée par le propriétaire le 2026-12-27.

## Summary

La page de résultats garde ses scores et ses rangs. Elle montre mieux ce qu'ils contiennent.

- **Résumé par candidat** : sujets clés, sujets les plus alignés, sujets les moins alignés, avec leur pourcentage et leur nombre de questions. Calcul dans un nouveau module du cœur (R1 à R4).
- **Fiche** : en mode court, les autres sujets sont détaillés un par un. Un sujet du résumé ouvre la fiche à l'endroit de ses questions (R5, R6).
- **Candidats non classés** : même résumé, juste après le classement, avec la raison exacte (R7).
- **Ce qui sépare deux candidats** : cinq questions au plus, avec les sources. Leur chargement ne révèle pas les candidats comparés (R8, R9).
- **Classement serré** : un encart au-dessus du classement (R10).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 24, pnpm 12

**Primary Dependencies**: inchangées (Next.js 16.4 en export statique, React 19.3, next-intl 4.14, Tailwind v4, Storybook 10.6). Aucune dépendance ajoutée

**Storage**: aucun. Tout est dérivé du lien et du jeu publié. L'ouverture d'un sujet passe par `history.state`, comme la fiche

**Testing**: Vitest avec tests de propriétés, stories avec axe en clair et sombre, Playwright

**Target Platform**: site statique sur Vercel Hobby, navigateurs à jour

**Project Type**: application web statique, projet unique

**Performance Goals**: classement affiché sans attendre les fichiers de sources ; résumés de tous les candidats calculés en moins de 50 ms dans le test de durée du cœur

**Constraints**: scores, rangs, sélection, liens et jeux publiés inchangés ; aucune requête qui révèle un résultat ; 320 px sans défilement horizontal ; couleurs par tokens

**Scale/Scope**: v8 (17 candidats, 88 questions, 18 sujets) et versions 1 à 7 ; 1 module du cœur, 3 composants ajoutés, 3 modifiés

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | État |
|---|---|---|
| I. Neutralité et traçabilité | Mêmes règles pour les classés et les non classés. Une position inconnue reste inconnue. Chaque écart montre ses sources, sans dire qui a raison | ✅ |
| II. Vie privée | Rien n'est envoyé ni enregistré. Charger d'office les sources des deux premiers aurait révélé le résultat dans les journaux de l'hébergeur : la section charge celles de tous les candidats (R9). Aucun évènement de mesure ajouté | ✅ |
| III. Cœur pur | Règles dans `src/core/summary`, pures, en fractions exactes, avec tests de propriétés. Score et classement inchangés | ✅ |
| IV. Design system | Trois composants dans `src/ui`, avec leurs stories, au clavier et à 320 px, dans les deux thèmes | ✅ |
| V. Tests et CI | Parcours dans les deux modes, avec candidats classés et non classés ; rejeu des liens de toutes les versions | ✅ |
| VI. i18n | Textes dans `fr.json`, conformes à la [charte](../../docs/charte-redaction.md) | ✅ |
| VII. Simplicité | Aucun service, aucune dépendance, aucun écran. Les sources pèsent environ 150 Ko compressés, chargées une seule fois et seulement à l'approche de la section | ✅ |

**Re-check post-design (Phase 1)** : conclusions inchangées. ✅

## Project Structure

### Documentation (this feature)

```text
specs/017-resultats-comparables/
├── spec.md
├── plan.md              # ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── core-summary.md
│   └── ui-et-textes.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/core/
├── score/themes.ts                  # + subjectScores, partagé par les deux modes
├── summary/                         # nouveau : résumé, raison, écarts, classement serré
├── index.ts, README.md

src/lib/results/
├── view-model.ts, types.ts          # vues du résumé, des écarts ; groupes de la fiche par sujet
├── history.ts                       # sujet visé dans la vue « fiche »

src/ui/
├── SubjectSummary/                  # nouveau
├── CandidateDifferences/            # nouveau
├── ComparisonQuestion/              # nouveau : bloc extrait de ComparisonDetail
├── RankingList/, InsufficientList/  # reçoivent le résumé
└── ComparisonDetail/                # emploie ComparisonQuestion

src/app/resultats/ResultsApp.tsx
src/app/methodologie/page.tsx
src/i18n/messages/fr.json
e2e/results.spec.ts, e2e/methodology.spec.ts, e2e/a11y.spec.ts
```

**Structure Decision**: projet unique existant. `summary` dépend de `score`, jamais l'inverse : le calcul du score ne peut pas être modifié par l'affichage.

## Ordre de réalisation

| Lot | Contenu | Dépend de |
|---|---|---|
| A | Cœur : sujets dans les deux modes, résumé, raison, écarts, classement serré, tests | rien |
| B1 | Résumé des candidats classés et non classés, fiche par sujet (US1, US2) | A |
| B2 | Ce qui sépare deux candidats (US3) | A, puis B1 pour `ResultsApp.tsx` et `fr.json` |
| B3 | Classement serré, page Méthodologie, contrôles d'ensemble (US4) | B2 |

A et chaque lot B ont leur pull request. Les lots B se suivent, car ils modifient les mêmes fichiers. Aucun lot ne tourne en même temps que 018-G, qui modifie aussi `fr.json` ([organisation](../../docs/organisation-016-018.md)).

Tout se développe et se teste sur la **v8**. Aucun texte ni test n'écrit en dur un nombre propre à une version. La v9 ([PR #84](https://github.com/ScandalousMan/radar-2027/pull/84)) reste en brouillon jusqu'à la fusion du lot B3.

## Risques

| Risque | Réponse |
|---|---|
| Un score change pendant l'extraction de `subjectScores` | rejeu des liens des versions 1 à 8, sans modifier les fixtures |
| La page devient longue | trois colonnes sur grand écran ; sur téléphone, seuls les sujets clés sont visibles au départ |
| Beaucoup d'arrêts au clavier : jusqu'à onze sujets par candidat | nom du candidat en titre et boutons « Voir le détail » et « Comparer » avant le résumé, pour passer d'un candidat à l'autre |
| La fiche bouge quand les citations arrivent après l'ouverture sur un sujet | nouveau placement sur le sujet, sauf si la personne a déjà fait défiler la page |
| En mode court, un pourcentage repose sur deux ou trois questions | nombre de questions écrit à côté de chaque pourcentage |
| Les tests avec cinq personnes (SC-004, SC-005) dépendent du propriétaire | prévus après B3, ils ne bloquent pas la fusion |

## Complexity Tracking

Aucune violation à justifier.
