---

description: "Liste des tâches — 010 Banque cœur"
---

# Tasks: Banque cœur de 100 questions renseignées pour tous les candidats

**Input**: [spec.md](spec.md), [plan.md](plan.md)

**Tests**: requis (constitution V : une règle = un fichier = un test = des fixtures). Vitest avec `</dev/null`.

**Garde-fous** : jamais `pnpm data:extract` ; le chercheur n'écrit jamais dans `data/corpus/positions/` ; aucune position déduite d'un parti ou d'un agrégateur ; sélection, score, codec, publication inchangés ; aucun son audible.

## Phase 1 : Sujets largement débattus (US1, P1)

- [x] T001 [US1] Recherche des sujets abordés par ≥ 9 candidats déclarés en 2025-2026, comparaison aux 310 questions (agent de recherche, sources web)
- [x] T002 [US1] Dossier `data/relectures/2026-12-05-sujets-debattus.md` : sujets, estimation et noms des candidats, sources du débat, question existante la plus proche, verdict
- [x] T003 [US1] Nouvelles questions `draft` dans `data/corpus/questions/<thème>.yaml` (énoncé neutre, grille cochée, enjeu propre, polarité équilibrée par thème)
- [x] T004 [US1] Vérification indépendante de la neutralité et du non-recouvrement, puis activation (`reviewer: adrien`, pratique > 10 éléments) ou validation interactive (≤ 10) ; `pnpm data:validate` vert

## Phase 2 : Banque cœur (US2, P1)

- [x] T005 [P] [US2] Schéma `CoreBankEntrySchema` dans `scripts/data/lib/schema/core-bank.ts`, export, chargement facultatif `corpus.coreBank` dans `scripts/data/lib/corpus.ts` ; test de schéma
- [x] T006 [US2] `scripts/data/lib/core-bank.ts` : constantes R5, `knownWithoutCache`, `proposeCoreBank` (FR-005) ; tests : déterminisme, 4 enjeux/thème, une question par enjeu, taille 100
- [x] T007 [US2] Règle `scripts/data/lib/rules/CORE.ts` (FR-006) inscrite dans `rules/index.ts` ; test avec un cas par défaut (inconnue, non active, enjeu en double, thème < 4, taille hors bornes, liste retirée sans motif)
- [x] T008 [US2] Commande `scripts/data/core.ts` (`propose [--write]`) + script `data:core` dans `package.json`
- [x] T009 [US2] Générer la proposition, constituer `data/corpus/banque-coeur.yaml` (avec les nouvelles questions de T004 retenues sur estimation), dossier `data/relectures/2026-12-05-banque-coeur.md` des écarts

## Phase 3 : Rapport des trous (US3, P1)

- [x] T010 [US3] `computeCoreReport` dans `core-bank.ts` : états des paires (R3), compteurs, missions (R4), `renderCoreMarkdown` ; tests : exclusivité des états, épuisée via journal, en relecture prime, ordre des missions, objectif recalculé sur les déclarés
- [x] T011 [US3] Sous-commande `data:core report` → `data/reports/banque-coeur.{json,md}`
- [x] T012 [US3] Règle `CORE` : erreur « rapport périmé » ; test (rapport absent, rapport modifié)
- [x] T013 [US3] Générer le rapport ; contrôle manuel 3 questions × 2 candidats (SC-002) ; `pnpm verify` vert ; commit et PR

## Phase 4 : Campagne ciblée (US4, P2)

- [x] T014 [US4] Lot 1 : missions des 5 candidats les moins couverts (Batho, Arthaud, Kazib, Asselineau, Philippe…) confiées à l'orchestrateur 008 ; preuves et journaux dans `data/recherche/`
- [x] T015 [US4] Conversion des preuves en positions `draft` (sources enregistrées par `data:source`, citations retrouvées au cache)
- [x] T016 [US4] Vérification indépendante et relecture (pratique > 10 éléments) ; `data:validate` vert
- [x] T017 [US4] Rapport régénéré ; SC-004 mesuré (≥ 100 paires passées à renseignée ou épuisée, progrès des 5 candidats) ; PR de données du lot
- [x] T018 [US4] Lots suivants tant que des paires ouvertes rapportent (hors clôture de la spec, SC-005) — close le 2026-12-13 après le mini-lot 5

## Dépendances

Phase 1 → T009 (nouvelles questions candidates au cœur). T005 → T006 → T007/T008 → T009. T006 → T010 → T011/T012 → T013 → Phase 4.

## Écarts et état (2026-12-06)

- T014–T017 faites : lot 1 (Batho, Arthaud, Kazib, Asselineau, Philippe), 168 preuves, 74 positions relues (validation automatisée au nom d'adrien après vérification indépendante), dossier `data/relectures/2026-12-06-banque-coeur-lot-1.md`. SC-004 atteint : 268 paires passées à renseignée ou épuisée.
- Branche rebasée sur main après la fusion de #43 (Villepin) : 18 déclarés, objectif 15 par question ; Villepin a ses 100 paires ouvertes, prioritaire pour le lot 2.
- T018 lot 2 (2026-12-06) : Villepin (4 missions), Arthaud, Asselineau, Glucksmann, Attal ; 55 positions relues (validation automatisée au nom d'adrien), dossier `data/relectures/2026-12-06-banque-coeur-lot-2.md` ; 228 paires passées à renseignée ou épuisée (580 → 352 ouvertes), 5/100 questions à l'objectif.
- T018 lots 3 et 4 (2026-12-12) : dossiers `data/relectures/2026-12-12-banque-coeur-lot-3.md` et `-lot-4.md` ; 7/100 à l'objectif, 92 paires ouvertes.
- T018 mini-lot 5 (2026-12-13) puis clôture, sur décision d'adrien : 10/100 à l'objectif, 80 paires ouvertes ; dossier `data/relectures/2026-12-13-banque-coeur-lot-5.md`. L'objectif (80 % des déclarés) est inchangé et reste suivi par le rapport (SC-005) ; une nouvelle campagne n'a lieu que sur demande.
