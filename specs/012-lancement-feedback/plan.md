# Implementation Plan: Lancement public et boucle de feedback

**Branch**: `012-lancement-feedback` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-lancement-feedback/spec.md`

## Summary

Rendre le radar lançable le 22 décembre 2026 sur `https://radar-2027-six.vercel.app/` et y
brancher une boucle de feedback. Quatre blocs :

1. **Prêt au lancement (US1, P1)** : profil e2e mobile 375 px et contrôle axe des pages (ajout
   de `@axe-core/playwright`), aperçu de partage statique (image Open Graph commitée,
   `metadataBase`), taux de couverture dans « Données insuffisantes », pages mentions légales et
   confidentialité, contact `mailto:`, pied de page refait (le lien `/a-propos` actuel est mort).
2. **Mesure anonyme (US2, P1)** : module `src/lib/measure` qui envoie **lui-même** à l'API de
   collecte d'Umami Cloud UE un catalogue fermé de 10 événements, avec la liste de champs du
   Principe II 1.1.1 ; aucun script tiers ; dédoublonnage par `history.state` ; inactif hors de
   l'hôte de production, avec DNT ou GPC, ou sans identifiant de site.
3. **Retours qualitatifs (US3, P2)** : formulaire de ticket GitHub prérempli (dépôt public) et
   lien e-mail de secours depuis chaque position affichée ; micro-feedback « Le classement vous
   semble-t-il juste ? » compté comme événement, commentaire par `mailto:`.
4. **Boucle produit (US4, P2)** : `data/corpus/journal.yaml` validé en CI et rendu sur `/journal`,
   procédure `docs/rituel-hebdomadaire.md`, `docs/indicateurs.md`, étiquettes GitHub.

Aucune donnée, règle de score ni position ne change (gel 010 T018).

## Technical Context

**Language/Version**: TypeScript strict, Node.js 24

**Primary Dependencies**: Next.js 16 (App Router, export statique), React 19, next-intl 4,
Tailwind CSS v4, zod 4 ; développement : Playwright 1.65, Vitest, fast-check, Storybook 10 ;
**ajout** : `@axe-core/playwright` (développement seulement, R12)

**Storage**: aucun côté site ; fichiers versionnés (`data/corpus/journal.yaml`, `docs/*.md`) ;
mesure agrégée chez Umami Cloud UE (tiers, R1)

**Testing**: Vitest (unitaires + propriétés : charge utile de mesure, liens de signalement,
schéma du journal), Storybook a11y (`FairnessPrompt`, `InsufficientList`, `PageShell`,
`QuestionDetail`), Playwright `chromium` + `mobile`, axe, e2e de non-fuite (SC-003)

**Target Platform**: navigateurs evergreen bureau et mobile ; Vercel Hobby (statique)

**Project Type**: application web statique, projet unique

**Performance Goals**: aucun ralentissement perceptible : envoi différé, non attendu ; module
de mesure < 2 Ko compressés ; image OG < 150 Ko

**Constraints**: Principes II et VII 1.1.1 (liste fermée de champs, un seul service tiers,
`connect-src` seul) ; aucune variable d'environnement requise pour construire ; calendrier :
P1 en production le 17/12, signalement le 21/12, ouverture le 22/12

**Scale/Scope**: ~10 testeurs au soft launch puis quelques milliers de visiteurs ; quota Umami
Hobby 100 000 événements par mois (R1) ; 3 nouvelles pages, 1 nouveau composant, 2 modules
`src/lib`, ~10 fichiers modifiés

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Constitution **1.1.1** (amendement MINEUR 1.1.0 du 2026-12-13, exigé par FR-011, puis correctif
1.1.1 du même jour nommant les champs techniques de routage et la classe d'écran, constat D1).

| Principe | Vérification | Statut |
|---|---|---|
| I. Neutralité et traçabilité | Aucun signalement ni verdict ne modifie une donnée (FR-015) ; correction par 008 + relecture + PR de données ; journal relu par PR ; taux de couverture affiché pour tous selon la même règle | ✅ |
| II. Vie privée | Rien du parcours ne part : catalogue fermé, champs `website, hostname, url (chemin), screen (classe), name, data{mode, version}` ; pas de fragment, pas de query, pas de cookie ni stockage (dédoublonnage par `history.state`, propre à l'onglet) ; liens de signalement construits uniquement depuis des données publiées ; DNT/GPC respectés ; test e2e bloquant SC-003 | ✅ (1.1.1) |
| III. Cœur pur | Rien dans `src/core` ; `buildPayload`, `shouldSend`, `buildReportUrl` sont des fonctions pures de `src/lib` testées par propriétés | ✅ |
| IV. Design system | `FairnessPrompt` nouveau composant `src/ui` avec stories et a11y ; `InsufficientList`, `PageShell`, `QuestionDetail` étendus avec stories ; tokens seulement ; image OG produite depuis les tokens ; vérification 375 px | ✅ |
| V. Tests et CI | Parcours e2e étendus au profil mobile ; axe sur les pages ; e2e mesure, aperçu, nouvelles pages ; schéma du journal dans `data:validate` | ✅ |
| VI. i18n | Tous les textes (mentions, confidentialité, journal, micro-feedback, signalement, objets d'e-mail) dans `fr.json` ; le contenu du journal est une donnée (`data/corpus`) | ✅ |
| VII. Statique et sobriété | Export statique inchangé ; aucun backend, fonction ni stockage Vercel ; un seul service tiers (Umami, autorisé 1.1.0) ; texte libre par `mailto:` ; une dépendance de développement ajoutée (justifiée R12) | ✅ |

Gate initial : **PASS**. Re-check après Phase 1 : **PASS** (aucune dérogation ; Complexity
Tracking vide).

Points de vigilance reportés aux tâches :

- l'adresse de collecte et la région UE sont confirmées à la création du compte (R1) avant de
  figer la CSP ;
- le routeur Next.js doit préserver la clé `radarMeasured` de `history.state` (test e2e de
  rechargement, R7) ; à défaut, repli documenté : dédoublonnage en mémoire seulement, double
  comptage au rechargement accepté et signalé dans `docs/indicateurs.md`.

## Project Structure

### Documentation (this feature)

```text
specs/012-lancement-feedback/
├── plan.md
├── research.md            # R1–R14
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── measurement-events.md
│   ├── report-and-feedback.md
│   └── pages-and-metadata.md
├── checklists/requirements.md
└── tasks.md               # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── lib/
│   ├── site.ts                      # NOUVEAU : url, repoUrl, contactEmail, measure{…}
│   ├── measure/                     # NOUVEAU : events.ts, send.ts, once.ts, index.ts (+ tests)
│   └── feedback/                    # NOUVEAU : report.ts, verdict.ts (+ tests)
├── ui/
│   ├── FairnessPrompt/              # NOUVEAU : composant + stories + test
│   ├── InsufficientList/            # coverage par ligne, texte révisé
│   ├── PageShell/                   # pied de page refait
│   ├── QuestionDetail/              # prop reportHref (+ lien e-mail)
│   └── ComparisonTable/             # lien de signalement de la cellule ouverte
├── app/
│   ├── layout.tsx                   # metadataBase, openGraph, twitter
│   ├── opengraph-image.png, twitter-image.png   # NOUVEAU (commités)
│   ├── page.tsx                     # accueil-vu
│   ├── questionnaire/…              # sujets-valides, questionnaire-commence/termine, relais de fin
│   ├── resultats/ResultsApp.tsx     # resultats-*, partage, FairnessPrompt, liens de signalement
│   ├── methodologie/candidats/[id]/page.tsx  # nouveau constructeur de lien
│   ├── mentions-legales/page.tsx    # NOUVEAU
│   ├── confidentialite/page.tsx     # NOUVEAU
│   └── journal/page.tsx             # NOUVEAU (lecture au build)
└── i18n/messages/fr.json            # legal.*, privacy.*, journal.*, feedback.*, footer

data/corpus/journal.yaml             # NOUVEAU, entrées v1–v6
scripts/data/                        # schéma du journal + règle dans validate.ts
scripts/og/render.ts                 # NOUVEAU : rendu ponctuel de l'image OG
.github/ISSUE_TEMPLATE/              # NOUVEAU : signalement-position.yml, config.yml
docs/                                # NOUVEAU : rituel-hebdomadaire.md, indicateurs.md
e2e/                                 # a11y, measure, launch ; @parcours ; headers.spec.ts
playwright.config.ts                 # projet mobile
vercel.json                          # connect-src Umami
.github/workflows/ci.yml             # env du build de test (hôtes et identifiant factice)
.env.example                         # NEXT_PUBLIC_MEASURE_HOSTS, NEXT_PUBLIC_MEASURE_WEBSITE_ID
```

**Structure Decision**: projet unique existant. Les effets de bord (réseau, `history`) vivent
dans `src/lib/measure`, appelés depuis `src/app` ; `src/ui` reste sans réseau ; `src/core`
n'est pas touché.

## Livraison par lots (calendrier de la spec)

| Lot | Contenu | Échéance |
|---|---|---|
| A | US1 complète + US2 complète + amendement (fait) | production le 17/12 |
| B | US3 « Signaler une erreur » + correctifs du soft launch | 21/12 |
| C | US3 micro-feedback + US4 (journal, rituel, indicateurs) | après le 22/12 possible |

Actions du propriétaire : créer le compte Umami Cloud UE et donner l'identifiant de site ;
recruter les 10 testeurs (SC-002) ; valider les textes des mentions et de la confidentialité.

## Complexity Tracking

Aucune violation : section vide.
