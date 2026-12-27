# Implementation Plan: Textes clairs, réponse neutre et termes définis

**Branch**: `016-textes-clairs` | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-textes-clairs/spec.md`, validée par le propriétaire le 2026-12-27.

## Summary

La fonctionnalité change ce que le site dit, pas ce qu'il calcule.

- **Textes** : 117 textes d'interface remplacés d'après [textes.md](textes.md), puis alignement des 14 autres textes qui emploient un mot écarté par la [charte](../../docs/charte-redaction.md) (R1, R2).
- **Neutre et sans avis** : deux libellés et l'aide de la première question. Le code des réponses ne change pas (R3).
- **Termes définis** : surlignage par les tokens existants, sans toucher au comportement (R4).
- **Choix du mode** : nombre de candidats classés, calculé dans le navigateur par une fonction déjà présente dans le cœur, pour les sujets choisis par la personne (R5).
- **Glossaire** : second lot et sept définitions réécrites, dans une pull request de données (R6).
- **Garde-fou** : une vérification des mots et tournures écartés, qui avertit sans bloquer (R7).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 24, pnpm 12

**Primary Dependencies**: inchangées (Next.js 16.4 en export statique, React 19.3, next-intl 4.14, Tailwind v4, Storybook 10.6). Aucune dépendance ajoutée

**Storage**: `src/i18n/messages/fr.json` ; `data/corpus/glossaire.yaml`, publié dans `public/data/glossary.json` (hors versions)

**Testing**: Vitest, stories avec axe en clair et sombre, Playwright

**Target Platform**: site statique sur Vercel Hobby, navigateurs à jour

**Project Type**: application web statique, projet unique

**Performance Goals**: aucun chargement supplémentaire sur l'écran du mode ; nombre de candidats classés obtenu sans attente visible

**Constraints**: scores, rangs, sélection, liens et jeux publiés inchangés ; glossaire publié sous 30 Kio ; 320 px sans défilement horizontal ; couleurs par tokens

**Scale/Scope**: 131 textes sur 581, 3 composants modifiés, 1 script ajouté, environ 16 termes ajoutés aux 36 existants

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | État |
|---|---|---|
| I. Neutralité et traçabilité | Même texte et même règle pour tous. Définitions sourcées, relues, sans jugement. L'aide d'une IA à la rédaction est dite sur la page Méthodologie (n° 104). Aucune position modifiée | ✅ |
| II. Vie privée | Aucune donnée collectée ou envoyée. Les textes de confidentialité gardent toutes leurs informations, contrôlées une à une | ✅ |
| III. Cœur pur | Aucun changement dans `src/core`. Le nombre de candidats classés vient de `rankedCandidates`, déjà testée. Les textes de la Méthodologie restent conformes aux formules | ✅ |
| IV. Design system | Tokens existants, stories mises à jour, contraste du surlignage testé dans les deux thèmes | ✅ |
| V. Tests et CI | Parcours existants adaptés aux nouveaux textes ; rejeu des liens inchangé ; vérification des mots écartés ajoutée à la CI, sans blocage | ✅ |
| VI. i18n | Tous les textes restent dans `fr.json` | ✅ |
| VII. Simplicité | Aucun service, aucune dépendance, aucun écran | ✅ |

**Re-check post-design (Phase 1)** : conclusions inchangées. ✅

## Project Structure

### Documentation (this feature)

```text
specs/016-textes-clairs/
├── spec.md
├── textes.md            # textes retenus, phrase par phrase
├── plan.md              # ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/ui-et-textes.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/i18n/
├── messages/fr.json                 # textes retenus, clés ajoutées (contrat)
└── wording.ts                       # nouveau : mots et tournures écartés, exceptions
scripts/i18n/check-wording.ts        # nouveau : pnpm check:wording
.github/workflows/ci.yml             # + étape d'avertissement

src/ui/
├── DefinedTerm/                     # surlignage
├── ModeChoice/                      # + nombre de candidats classés
├── ResultsHeader/                   # + sens de l'échelle
├── tokens.css                       # épaisseur et décalage du trait
└── tokens.test.ts                   # + contraste du trait sur le surlignage

src/app/questionnaire/mode/page.tsx  # rankedCandidates pour les deux sélections

data/corpus/glossaire.yaml           # pull request de données distincte
data/relectures/<date>-glossaire-2.md
public/data/glossary.json

e2e/                                 # libellés adaptés, écran du mode, terme surligné
```

**Structure Decision**: projet unique existant, aucun nouveau dossier de code hors `scripts/i18n`.

## Ordre de réalisation

| Lot | Contenu | Pull request | Peut avancer en même temps que |
|---|---|---|---|
| A | Textes d'interface, « Neutre » et « Sans avis », vérification des mots | code | B, C |
| B | Surlignage des termes | code | A, C |
| C | Recherche et rédaction du second lot du glossaire, un agent par groupe de termes | données | A, B |
| D | Nombre de candidats classés et sens de l'échelle | code | C |
| E | Relecture du glossaire par un agent différent de l'auteur, puis publication | données | D |
| F | Textes figés dans le jeu publié et question 171 (R8) | données, dans la v9 (PR #84) | après la livraison de la 016 et de la 017 |

D attend A, car les deux modifient `fr.json`. Modèles, outils et consignes des agents : [organisation](../../docs/organisation-016-018.md).

Tous les lots de code se développent et se testent sur la **v8**, version en ligne. Aucun texte ni test ne doit écrire en dur un nombre propre à une version. Le lot F ne bloque pas la livraison de la 016.

## Risques

| Risque | Réponse |
|---|---|
| Un nouveau texte de Méthodologie s'écarte de la formule | relecture de chaque texte du calcul face au code ; les exemples chiffrés restent générés depuis `src/core` |
| Une variable perdue dans un texte | contrôle des variables ICU entre ancien et nouveau texte, avant et après application |
| Le surlignage oriente la lecture d'une question | même rendu pour tous les termes, vérifié avec cinq personnes (SC-006) |
| Un texte long déborde à 320 px | stories et parcours à 320 px dans les deux thèmes |
| Le nombre de candidats classés est lu comme une note du mode | texte sans comparaison, raison donnée (FR-011) |

## Complexity Tracking

Aucune violation à justifier.
