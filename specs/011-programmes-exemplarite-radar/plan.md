# Implementation Plan: Programmes publiés, thème Exemplarité et rendu en radar

**Branch**: `011-programmes-exemplarite-radar` | **Date**: 2026-12-06 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-programmes-exemplarite-radar/spec.md` (décisions du propriétaire du 2026-12-05 : Exemplarité hors score, suspicion à partir de l'enquête annoncée officiellement ; du 2026-12-06 : confrontation par critère, bloc final facultatif dans les deux modes).

## Summary

Trois incréments indépendants, chacun publiable (research R15).

**1. Périmètre et programmes (US1, US2)**. Le filtrage des déclarés existe déjà dans `data:publish` (R2) ; le défaut vient d'un registre non revu. On ajoute une **revue de périmètre** datée (`data/corpus/revues-perimetre.yaml`, commande `pnpm data:perimetre propose|report`, campagne de l'agent arbitrée par le propriétaire). Sa fraîcheur (≤ 30 jours) est contrôlée par `data:publish` à la date de publication, jamais par `data:validate` (R3). Chaque candidat gagne un bloc `programme` (statut, date de vérification, source, portée) publié dans `main.json` ; la répartition des positions par niveau de preuve est dérivée côté client (R4). Un programme détecté ouvre une mission de relevé sur la banque cœur (010) et la banque active. Une matrice `data/recherche/programmes/<candidat>.yaml` rend la priorité du programme vérifiable par `data:publish` (`PROG-PRIORITY`) ; une divergence avec une position relue est consignée (`divergence`) et signalée, jamais écrasée (R5).

**2. Radar (US4)**. Composant SVG maison `RadarChart` dans le design system, alimenté par les scores par thème existants (`ThemeScore.percent`) : 1 à 4 séries distinguées par motif et forme, axes « données insuffisantes » non tracés, repli en barres sous 3 axes, résumé textuel et tableau équivalent (R13). La comparaison passe de 3 à 4 candidats. Score, codec et lien inchangés.

**3. Exemplarité (US3)**. Thème `kind: exemplarite` dans le corpus, publié dans un bloc séparé `main.json.exemplarity`, jamais dans `themes` : il ne peut entrer ni dans les priorités, ni dans les quotas, ni dans le score, ni dans le radar (R6). Éléments de parcours par candidat avec catégories, stades, issues et domaines fermés, force dérivée (R7) ; sources qualifiées par nature et règle d'attestation `EXEM-ACT` (R8) ; éléments clos non publiés, amnistie jamais enregistrée car le dépôt est public (R9) ; journal de recherche obligatoire pour chaque déclaré (R10). Au moins 6 questions neutres avec critère ; **règles de sélection 4** = sélection des règles 3 + bloc d'Exemplarité facultatif en fin de questionnaire, format de lien inchangé (R11). Fonction pure `exemplarityReport` qui confronte les exigences exprimées aux faits, par critère, sans total ni classement ; rubrique des résultats en ordre alphabétique et rubrique de fiche (R12). Porte : relecture juridique externe avant la première PR de données d'Exemplarité et avant la première publication (R16).

## Technical Context

**Language/Version**: TypeScript 5.9 (strict), Node.js 24, pnpm 12 (socle inchangé)

**Primary Dependencies**: aucune nouvelle. Utilisées : Next.js 16.4 (export statique), React 19.3, Zod 4.6, fast-check, next-intl 4.14, Tailwind v4 (tokens), Storybook 10.6 + addon a11y, Vitest, Playwright 1.65. Radar en SVG maison (R13).

**Storage**: corpus YAML : `candidates.yaml` (+ `programme`), `themes.yaml` (+ `kind`), `revues-perimetre.yaml` (nouveau), `questions/exemplarite.yaml` (nouveau), `exemplarite/<candidat>.yaml` (nouveau), `sources/` (+ `kind: fait_judiciaire`), `positions/` (+ `divergence`) ; recherche 008 : `data/recherche/programmes/<candidat>.yaml` (nouveau), journaux de revue et d'Exemplarité ; jeux publiés `public/data/versions/<n>/` (bloc `exemplarity`, `candidates[].programme`, `selectionRules: 4`) ; relectures `data/relectures/`.

**Testing**: Vitest. Cœur : propriétés des règles 4 (préfixe = sélection des règles 3, bloc constant et en fin, déterminisme) ; bijection du codec avec bloc (`decode(encode(s)) = s`, longueurs) ; score indépendant des réponses au bloc (changer une réponse d'Exemplarité ne change aucun score) ; `exemplarityReport` (exigence exprimée selon la polarité, correspondance par critère, aucun champ agrégé, éléments clos absents) ; rejeu des liens v1 à v5 inchangé. Scripts : règles `PERIM`, `PROG`, `EXEM-SCHEMA`, `EXEM-STAGE`, `EXEM-ACT`, `EXEM-QUESTION` avec fixtures de violation ; contrôles de publication `PERIM-FRESH`, `PROG-PRIORITY`, `EXEM-FRESH`, `EXEM-JOURNAL` ; `data:perimetre`. UI : `RadarChart` (valeurs tracées = valeurs du tableau, axes nuls, 4 séries, repli), stories a11y clair/sombre et 320 px ; `ExemplarityPanel` (présomption d'innocence, formulations). e2e Playwright : bloc facultatif (ouvert, ignoré), rubrique, radar 1 et 4 candidats, refus du 5e, lien partagé avec bloc. Test utilisateur SC-005 (5 personnes) mené par le propriétaire.

**Target Platform**: site statique Next.js servi par Vercel Hobby (navigateurs evergreen) ; scripts de données en local

**Project Type**: application web statique, projet unique ; pipeline de données hors bundle

**Performance Goals**: sélection inchangée (< 1 ms) ; `exemplarityReport` < 1 ms (≤ 25 candidats × ≤ 20 éléments × ≤ 12 questions) ; rendu du radar < 16 ms pour 4 séries × 24 axes ; `data:perimetre propose` < 10 s.

**Constraints**: versions publiées immuables (`PUB-IMMUTABLE`) ; liens v1 à v5 identiques ; format de lien inchangé ; `main.json` ≤ 300 Kio (v5 : 48 Kio) ; cœur pur ; aucune extraction payante (positions et éléments écrits en session par l'agent) ; aucune horloge dans `data:validate` ; aucune couleur de parti ; 320 px sans défilement horizontal ; dépôt public : aucune donnée réelle d'Exemplarité commitée avant la relecture juridique (R16), aucune condamnation amnistiée ou réhabilitée enregistrée (R9).

**Scale/Scope**: 19 candidats déclarés (après #43), 18 thèmes politiques + 1 thème Exemplarité, banque cœur de 100 questions, 6 à 10 questions d'Exemplarité, quelques dizaines d'éléments de parcours. 6 règles de validation nouvelles, 4 contrôles de publication, 1 commande nouvelle (`data:perimetre`), 2 commandes étendues (`data:publish`, `data:review`), 1 module de cœur nouveau (`src/core/exemplarity`), 1 module étendu (`selection`), 2 composants UI nouveaux (`RadarChart`, `ExemplarityPanel`), 2 étendus (`ComparisonTable`, `PositionCard`), 1 étape du questionnaire, 1 version publiée par incrément.

**Dépendances**: PR #42 (010, banque cœur) et #43 (Villepin) fusionnées, puis rebase de la branche sur `main` (R1).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | État |
|---|---|---|
| I. Neutralité et traçabilité | Positions de programme sourcées (`kind: programme`), relues, divergences consignées. Éléments d'Exemplarité : acte attesté, sources qualifiées, relecture, même collecte pour tous (journal obligatoire, `EXEM-JOURNAL`). Questions d'Exemplarité soumises à la check-list de neutralité et à l'équilibre des polarités. Critères d'inclusion inchangés ; revue de périmètre publique sur la page Méthodologie. Rubrique en ordre alphabétique, sans total. | ✅ |
| II. Vie privée | Réponses au bloc d'Exemplarité dans le fragment, calcul dans le navigateur ; rien de nouveau n'est envoyé. | ✅ |
| III. Cœur pur | `selection` (règles 4) et `exemplarity` dans `src/core`, purs, testés par propriétés ; la Méthodologie reprend les règles du code (exemples de confrontation en fixtures). Le radar ne calcule rien. | ✅ |
| IV. Design system | `RadarChart` et `ExemplarityPanel` dans `src/ui` avec stories et a11y ; tokens seulement (`--color-series-4` ajouté) ; 320 px, clair et sombre ; séries distinguées sans couleur ; aucune couleur de parti. | ✅ |
| V. Tests et CI | e2e des parcours touchés (questionnaire avec bloc, résultats, lien partagé) ; nouvelles règles en CI via `data:validate` ; contrôles dépendant de la date seulement à la publication (CI reproductible). | ✅ |
| VI. i18n | Chaînes d'interface (rubrique, présomption d'innocence, libellés de stades et de domaines, résumé du radar) dans `src/i18n/messages` ; textes de données (qualifications, énoncés) dans le corpus. | ✅ |
| VII. Simplicité | Aucune dépendance, aucun backend, aucun cron : la veille est une campagne de l'agent. Une commande nouvelle. Bloc publié de quelques dizaines de Kio. | ✅ |
| Flux de travail | Spec relue par le propriétaire (lancement de `/speckit-plan` le 2026-12-06, deux points tranchés). Données (programmes, éléments) en PR séparées du code, relues par adrien. | ✅ |

Aucune dérogation : Complexity Tracking vide.

**Re-check post-design (Phase 1)** : les contrats ([corpus-files.md](contracts/corpus-files.md), [published-dataset.md](contracts/published-dataset.md), [validation-rules.md](contracts/validation-rules.md), [core-api.md](contracts/core-api.md), [ui-components.md](contracts/ui-components.md)) ne changent aucune conclusion. Point d'attention consigné : le dépôt étant public, toute donnée d'Exemplarité commitée est une mise en ligne ; la porte R16 le traite. ✅

## Project Structure

### Documentation (this feature)

```text
specs/011-programmes-exemplarite-radar/
├── spec.md
├── demande.md
├── plan.md              # ce fichier
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── corpus-files.md
│   ├── published-dataset.md
│   ├── validation-rules.md
│   ├── core-api.md
│   └── ui-components.md
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
data/
├── corpus/
│   ├── candidates.yaml                 # + programme (R4)
│   ├── themes.yaml                     # + kind, thème exemplarite (R6)
│   ├── revues-perimetre.yaml           # nouveau (R3)
│   ├── questions/exemplarite.yaml      # nouveau (R11)
│   ├── exemplarite/<candidat>.yaml     # nouveau (R7), après la porte R16
│   ├── positions/<candidat>.yaml       # + divergence (R5)
│   └── sources/<candidat>.yaml         # + kind fait_judiciaire (R8)
├── recherche/
│   ├── programmes/<candidat>.yaml      # nouveau : matrice de relevé (R5)
│   └── journaux/                       # journaux de revue et d'Exemplarité (R3, R10)
└── fixtures/violations/{PERIM,PROG,EXEM-*}/

scripts/data/
├── perimetre.ts                        # nouveau : pnpm data:perimetre propose|report
├── publish.ts                          # contrôles PERIM-FRESH, PROG-PRIORITY, EXEM-FRESH, EXEM-JOURNAL
└── lib/
    ├── schema/{candidates,themes,questions,sources,positions,exemplarity,perimetre,research}.ts
    ├── rules/{PERIM,PROG,EXEM-SCHEMA,EXEM-STAGE,EXEM-ACT,EXEM-QUESTION}.ts
    └── publish/{build,exemplarity,checks}.ts

src/core/
├── dataset/types.ts                    # MainDataset.exemplarity, programme, selectionRules 4
├── bank/bank.ts                        # BankVersion.exemplarity
├── selection/                          # règles 4 : Selection.exemplarity
├── codec/                              # format inchangé (longueur dérivée de la sélection)
├── score/                              # inchangé (lit selection.items seulement)
└── exemplarity/                        # nouveau : requirementOf, exemplarityReport

src/ui/
├── RadarChart/                         # nouveau (R13)
├── ExemplarityPanel/                   # nouveau (R12)
├── ComparisonTable/                    # 4 séries
├── PositionCard/                       # divergence
└── tokens.css                          # --color-series-4

src/app/
├── questionnaire/                      # étape facultative « questions d'Exemplarité »
├── resultats/ResultsApp.tsx            # radar, rubrique Exemplarité, comparaison à 4
└── methodologie/                       # périmètre, programmes, Exemplarité, lecture des radars
    └── candidats/[id]/page.tsx         # programme, répartition, divergences, Exemplarité

src/lib/results/view-model.ts           # radarView, evidenceMix, exemplarityView
src/i18n/messages/                      # chaînes nouvelles
e2e/                                    # exemplarite.spec.ts, radar.spec.ts
.claude/skills/french-political-source-research/   # rubriques Exemplarité et relevé de programme
```

**Structure Decision**: projet unique existant (principe VII) ; aucun nouveau paquet. Le cœur reçoit un module pur (`exemplarity`), le design system deux composants, les scripts une commande.

## Complexity Tracking

Aucune violation de la constitution à justifier.
