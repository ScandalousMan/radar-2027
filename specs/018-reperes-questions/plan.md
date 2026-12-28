# Implementation Plan: « En savoir plus » sur une question

**Branch**: `018-reperes-questions` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/018-reperes-questions/spec.md`, validée par le propriétaire le 2026-12-27.

## Summary

Un lien sous l'énoncé ouvre une modale. Elle montre la situation actuelle, ce que cherchent les deux avis et ce que la question laisse ouvert.

- **Données** : un fichier par explication dans `data/corpus/explications/`, publié hors versions dans un seul fichier, comme le glossaire (R1, R2).
- **Contrôle** : une règle `EXPL` refuse une explication non relue, mal sourcée, trop longue ou déséquilibrée. Les chiffres sont comparés aux documents enregistrés (R4 à R6).
- **Modale** : boîte de dialogue commune, extraite de `ConfirmDialog`. Le contenu est demandé à la première ouverture, sans dire quelle question est lue (R3, R7).
- **Infographies** : six formes et une bibliothèque d'illustrations dans Storybook, dessinées à partir des données (R8).
- **Référendum** : l'explication porte sur le nouvel énoncé `democratie-referendum-tous-sujets`. Elle s'affichera avec la v10 (R9).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 24, pnpm 12

**Primary Dependencies**: inchangées (Next.js 16.4 en export statique, React 19.3, next-intl 4.14, Tailwind v4, zod 4.6, Storybook 10.6). Aucune dépendance ajoutée

**Storage**: `data/corpus/explications/*.yaml` et `data/corpus/explications-grille.yaml`, publiés dans `public/data/explanations.json`

**Testing**: Vitest, stories avec axe en clair et sombre, Playwright

**Target Platform**: site statique sur Vercel Hobby, navigateurs à jour

**Project Type**: application web statique, projet unique

**Performance Goals**: aucune requête de plus tant que rien n'est ouvert ; modale affichée tout de suite avec l'énoncé, contenu demandé une seule fois par visite

**Constraints**: scores, rangs, sélection, liens et jeux publiés inchangés ; aucune version publiée ; fichier du pilote sous 60 Kio ; 80 mots par explication ; 320 px sans défilement horizontal ; couleurs par tokens

**Scale/Scope**: 13 explications, dont 12 visibles sur la v9 ; 6 formes d'infographie ; 1 règle, 1 commande, 4 composants ajoutés, 4 modifiés

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | État |
|---|---|---|
| I. Neutralité et traçabilité | Deux avis de même forme et de longueur proche, sourcés. Grille publique, relectures consignées, contrôle bloquant. Aucune position modifiée. Données et code dans des pull requests séparées | ✅ |
| II. Vie privée | Aucun évènement de mesure à l'ouverture. Un seul fichier pour toutes les explications : la requête ne dit pas quelle question est lue. Rien ne vient d'un autre site | ✅ |
| III. Cœur pur | `src/core` ne reçoit qu'un schéma, comme pour le glossaire. Score, sélection et codec inchangés, liens rejoués | ✅ |
| IV. Design system | Composants dans `src/ui` avec leurs stories, au clavier et à 320 px, dans les deux thèmes. Couleurs des illustrations ajoutées aux tokens et testées | ✅ |
| V. Tests et CI | Règle `EXPL` dans `data:validate`, déjà bloquant. Parcours ouvert et fermé, dans le questionnaire et les résultats | ✅ |
| VI. i18n | Textes d'interface dans `fr.json`, contenus dans les données | ✅ |
| VII. Simplicité | Fichier statique, aucun service, aucune dépendance. Le circuit du glossaire est repris | ✅ |

**Re-check post-design (Phase 1)** : conclusions inchangées. ✅

## Project Structure

### Documentation (this feature)

```text
specs/018-reperes-questions/
├── spec.md, tri-questions.md, blueprint-infographies.md, sites-etudies.md
├── plan.md              # ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── donnees-et-controle.md
│   └── ui-et-textes.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/core/dataset/explanations.ts          # nouveau : schéma publié
src/lib/explanations/                     # nouveau : lecture au build, chargement à l'ouverture, contexte
src/lib/feedback/report.ts                # + signalement d'une explication

src/ui/
├── Dialog/                               # nouveau : boîte commune, extraite de ConfirmDialog
├── ConfirmDialog/                        # emploie Dialog
├── QuestionExplanation/                  # nouveau : lien, modale et contenu
├── Infographic/                          # nouveau : six formes
├── Illustration/                         # nouveau : bibliothèque SVG
├── QuestionCard/, QuestionDetail/, ComparisonQuestion/   # + lien
└── tokens.css, tokens.test.ts            # + couleurs des illustrations

src/app/questionnaire/layout.tsx          # partie serveur, transmet les questions expliquées
src/app/questionnaire/QuestionnaireShell.tsx   # nouveau : partie client du layout actuel
src/app/resultats/page.tsx
src/app/methodologie/page.tsx             # + grille des explications
src/i18n/messages/fr.json

scripts/data/explanations.ts              # nouveau : pnpm data:explanations
scripts/data/lib/rules/EXPL.ts            # nouveau
scripts/data/lib/rules/PUB-BUDGET.ts      # + explications ; limite du glossaire relevée
scripts/data/lib/schema/explanation.ts    # nouveau
scripts/data/lib/{context,corpus}.ts

data/corpus/explications/<question>.yaml  # pull request de données
data/corpus/explications-grille.yaml
data/corpus/governance.yaml               # + domaines institutionnels manquants (RTE, OCDE)
data/corpus/contributors.yaml             # + trois relecteurs, sans nom de personne
data/fixtures/explications-orientees/     # trois cas à refuser (US3)
data/relectures/<date>-explications-pilote.md
public/data/explanations.json

.github/ISSUE_TEMPLATE/signalement-explication.yml
.claude/skills/explication-neutre/        # méthode de rédaction et de relecture
e2e/explanation.spec.ts
```

**Structure Decision**: projet unique existant. Les explications suivent le chemin du glossaire, dans leur propre fichier.

## Ordre de réalisation

| Lot | Contenu | Pull request | Dépend de |
|---|---|---|---|
| A | Schéma, règle `EXPL`, commande de publication, grille, limites de taille, skill `explication-neutre` | code | rien |
| D | Tokens, illustrations, six formes d'infographie dans Storybook | code | contrat de données de ce plan |
| C | Sources du pilote : faits, avis, documents enregistrés, termes à définir | avec E | rien |
| E | Rédaction des 13 explications et de leurs infographies | données | A, C |
| G | Boîte commune, lien, modale, résultats, Méthodologie, signalement, parcours | code | A, D |
| F | Relecture de neutralité, puis partisan et opposant, par des agents qui n'ont rien rédigé | données, avec E | E |
| H | Relecture extérieure et test avec cinq personnes sur la prévisualisation, corrections, bilan de SC-001 à SC-004 | données, avec E | F, G |

A, C et D avancent en même temps. G se fusionne sans explication publiée : aucun lien n'apparaît tant que la pull request de données n'est pas fusionnée. Modèles et consignes : [organisation](../../docs/organisation-016-018.md).

US1 et US3 tiennent dans A, C, E, F et G sans infographie. Si D prend du retard, une explication part avec une ou deux phrases de situation.

**US4** ne demande plus de code. La question 171 est reformulée, ses positions sont relues et l'effet sur la prochaine version est mesuré ([relecture](../../data/relectures/2026-12-28-referendum-tous-sujets.md)). Les énoncés 172 et 173 restent : leurs explications disent ce qu'ils laissent ouvert.

**Aucun lot ne lance `pnpm data:publish`.** La v10 est une décision séparée du propriétaire.

## Risques

| Risque | Réponse |
|---|---|
| Une explication oriente la réponse | grille, relectures partisan et opposant, relecture extérieure ; publication bloquée s'il en manque une |
| Les deux avis sur le référendum sont inversés, car l'ancien énoncé avait le sens contraire | tri et prompt ChatGPT corrigés ; l'énoncé est recopié dans l'explication et comparé par la règle ; aucune reprise d'un contenu écrit pour l'ancienne question |
| Un chiffre est mal recopié | extrait du document et valeur comparés par script ; un calcul est refait par la règle |
| Le glossaire atteint sa limite : 30 400 octets sur 30 720 | limite relevée à 40 Kio dans le lot A, avant d'ajouter les termes du pilote |
| 80 mots ne suffisent pas | l'infographie et les sources ne comptent pas ; les faits débattus vont sous « Voir les sources » |
| La modale est vide sur une connexion coupée | l'énoncé reste affiché, avec un bouton pour réessayer et celui pour revenir à la question |
| Le fichier devient lourd avec 89 explications | mesuré au bilan du pilote ; un découpage se décide avant l'extension |
| Les testeurs et la relecture extérieure dépendent du propriétaire | A, D et G se fusionnent sans eux ; seule la publication des explications les attend |

## Complexity Tracking

Aucune violation à justifier.
