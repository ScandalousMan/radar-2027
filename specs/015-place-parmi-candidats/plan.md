# Implementation Plan: Votre place parmi les candidats

**Branch**: `015-place-parmi-candidats` | **Date**: 2026-12-23 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-place-parmi-candidats/spec.md` (décisions du propriétaire des 2026-12-22 et 2026-12-23, maquette v4 de référence, locale et non versionnée). Corrigé le 2026-12-23 après `/speckit-analyze`.

## Summary

En mode complet, sous le classement, une section remplace le radar des trois premiers candidats ; le mode court garde ce radar. Elle montre l'**accord** par sujet (colonne en trois dimensions, ou vue du dessus, qui est le radar actuel), puis les **positions** entre deux pôles dès qu'un à trois sujets sont choisis.

- **Cœur** : nouveau module pur `src/core/position`, en rationnels exacts : positions, candidat le plus proche, moyennes trompeuses, côté en toutes lettres (R4, R5). L'accord n'est pas recalculé : il vient de `ThemeScore.percent`.
- **Affichage** : une projection (`place.ts`) et un réducteur pur pour les candidats affichés, les sujets et la vue (`place-selection.ts`). L'état reste dans la page (R12).
- **Couleurs** : vert de l'application pour les sujets clés, blanc ou presque noir pour les autres selon le thème, palette renouvelée pour le répondant et les candidats, contrôlée pour trois daltonismes (R7).
- **Interface** : section `CandidatePlace` avec scène, fiche et tableaux équivalents. La scène utilise three.js, chargé seulement à l'approche de la section (R1, R3). Sans WebGL 2, le radar et les tableaux prennent le relais (R2).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 24, pnpm 12

**Primary Dependencies**: une nouvelle dépendance, `three` 0.187.0 (et `@types/three` en développement), justifiée en Complexity Tracking. Inchangées : Next.js 16.4 (export statique), React 19.3, next-intl 4.14, Tailwind v4, Storybook 10.6, fast-check

**Storage**: aucun. Contenu éditorial versionné : `src/lib/results/pole-terms.fr.json`

**Testing**: Vitest (propriétés du cœur, 1 000 résultats simulés, instantané du radar), stories avec axe en clair et sombre, Playwright (US1 à US4, avec et sans WebGL, clavier, 320 px, requêtes sortantes). Chromium sans écran fournit WebGL 2, vérifié

**Target Platform**: site statique sur Vercel Hobby, navigateurs à jour ; repli sans WebGL 2

**Project Type**: application web statique, projet unique

**Performance Goals**: classement affiché aussi vite qu'avant à 5 % près ; scène manipulable en moins de 3 s en 4G ; au moins 30 images par seconde sur un téléphone de milieu de gamme ; calcul des positions sous 5 ms

**Constraints**: score, classement, lien et jeux publiés inchangés ; aucun envoi ; radars de la fiche et de la comparaison inchangés hormis leurs couleurs ; mode court inchangé hormis les couleurs de son radar ; CSP inchangée ; environ 145 Ko compressés différés ; 320 px sans défilement horizontal ; couleurs par tokens

**Scale/Scope**: 17 candidats, 18 sujets, au plus 306 points ; 1 module de cœur, 4 composants nouveaux, 1 étendu, 1 token de couleur et 2 de hauteur ajoutés, 4 couleurs renouvelées, 1 partie de la Méthodologie

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | État |
|---|---|---|
| I. Neutralité et traçabilité | Seules les positions publiées, donc sourcées et relues, sont lues. Mêmes règles pour tous les candidats. Termes de pôle factuels, sans « neutre », relus en revue de code. Positions inconnues nommées, moyennes trompeuses signalées. | ✅ |
| II. Vie privée | Calcul dans le navigateur ; état ni stocké ni ajouté à l'adresse ; aucun événement de mesure nouveau ; test sur les requêtes sortantes. | ✅ |
| III. Cœur pur | Formules dans `src/core/position`, en `Ratio`, testées par propriétés ; la Méthodologie reprend les constantes et l'exemple du code. | ✅ |
| IV. Design system | Composants dans `src/ui` avec stories ; palette calculée pour les deux thèmes, sans teinte partisane pour les candidats ni pour le répondant (ocre doré, et non l'orange de la maquette), écarts testés en CI ; la scène lit ses couleurs dans les tokens ; clavier, toucher, 320 px. | ✅ |
| V. Tests et CI | Parcours US1 à US4, avec et sans WebGL, et non-régression du mode court ; `e2e/radar.spec.ts` adapté à la nouvelle vue par défaut. | ✅ |
| VI. i18n | Chaînes dans `fr.json` (`ui.place`) ; termes de pôle dans un fichier de contenu séparé, suffixé par la locale. | ✅ |
| VII. Simplicité et sobriété | Aucun service ni backend. Une dépendance de 145 Ko compressés, différée et isolée. | ✅ justifié ci-dessous |
| Flux de travail | Lancement de `/speckit-plan` par le propriétaire le 2026-12-23, pris comme validation de la spec, complétée par ses décisions du même jour (mode complet seulement, couleurs). | ✅ |

**Re-check post-design (Phase 1)** : conclusions inchangées. La palette remplace celle de la maquette, qui ne respectait pas FR-011 (R7). ✅

## Project Structure

### Documentation (this feature)

```text
specs/015-place-parmi-candidats/
├── spec.md
├── plan.md              # ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── core-api.md
│   ├── results-view.md
│   └── ui-components.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
.gitignore                              # docs/maquettes/ ignoré (fait le 2026-12-23)
eslint.config.mjs                       # `three` réservé à src/ui/PlaceScene/engine
package.json                            # + three, @types/three

src/core/
├── bank/bank.ts                        # + polarity, axis
└── position/                           # nouveau : positions, plus proche, cause d'écart, côté, exemple

src/lib/results/
├── place.ts                            # nouveau : placeView, crossView, placeSheet
├── place-selection.ts                  # nouveau : réducteur pur
├── pole-terms.ts, pole-terms.fr.json   # nouveaux : annexe A
└── view-model.ts                       # radarView : emplacements explicites

src/lib/design-tokens.ts                # + écart de couleur et simulation des daltonismes

src/ui/
├── CandidatePlace/                     # nouveau : section, sujets, candidats, légende
├── PlaceScene/                         # nouveau : hôte React, layout.ts pur
│   └── engine/                         # seul code qui importe three, chargé par import()
├── PlaceSheet/                         # nouveau : fiche
├── PositionTable/                      # nouveau : équivalent des vues croisées
├── RadarChart/                         # RadarTable extrait, rendu inchangé
├── Tokens.mdx                          # nouvelle palette décrite
└── tokens.css                          # + --color-you, --place-scene-height, --place-row-height ; séries 1 à 4 renouvelées

src/app/
├── resultats/ResultsApp.tsx            # mode complet : la section remplace le radar des trois premiers
└── methodologie/page.tsx               # FR-025

src/i18n/messages/fr.json               # + ui.place, methodology
e2e/                                    # place.spec.ts nouveau ; radar, measure, results adaptés
specs/011-programmes-exemplarite-radar/spec.md   # FR-017a : mode court seulement (015 FR-001)
```

**Structure Decision**: projet unique existant. La règle métier va dans `src/core`, la projection dans `src/lib/results`, le dessin dans `src/ui`. three.js est confiné à un dossier et ne touche ni le cœur ni les tests unitaires.

## Ordre de réalisation

Une pull request par étape, comme dans [tasks.md](tasks.md) :

1. **Section sans scène** (US1) : instantané du radar et mesures avant toute modification, palette, radar filtrable, amendement de 011, test de vie privée.
2. **Colonne** (US1) : moteur, repli, toucher, animations réduites, mesures de performance, puis téléphone réel avant fusion.
3. **Sujets croisés** (US2, US4) : champs de la banque, module `position`, termes de pôle, tableaux puis scène, clavier, 320 px, Méthodologie.
4. **Fiche** (US3) : fiche, avertissement et sa description dans la Méthodologie, vérification visuelle d'ensemble. Le test avec 5 personnes peut suivre la mise en ligne.

Dans les étapes 1 à 3, le radar ou les tableaux viennent avant la scène : l'équivalent accessible existe ainsi dès la première étape visible.

## Risques

| Risque | Réponse |
|---|---|
| La nouvelle palette change les couleurs de la fiche, de la comparaison et du mode court | dessin et formes inchangés, stories et vérification visuelle de ces trois vues |
| Fluidité non mesurable en CI (rendu logiciel) | qualité réduite automatiquement (R10) ; mesure sur téléphone réel avant fusion |
| Saut de mise en page au remplacement du radar par la colonne | hauteur réservée (R3), décalage mesuré dans l'e2e |
| Lecture d'une position comme un accord | phrase propre à chaque vue, avertissement selon la cause (FR-019), SC-004 |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Dépendance `three` (environ 145 Ko compressés), en tension avec le principe VII | Rendu 3D demandé et validé en maquette : profondeur, occlusion, rotation (FR-004, FR-013) | Une projection maison en Canvas 2D ne pèse rien, mais demande de réécrire et maintenir profondeur et éclairage pour un rendu différent. Le poids est différé (FR-024) et le repli fonctionne sans lui |
