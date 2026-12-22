# Tasks: Votes parlementaires comme source de positions

**Input**: [spec.md](spec.md), [plan.md](plan.md)

## Lot A — recherche des votes (US1)

- [X] T001 Lecture ZIP sans dépendance : `scripts/data/lib/votes/zip.ts`.
- [X] T002 Projection d'un scrutin et recherche de pistes : `scripts/data/lib/votes/scrutins.ts`.
- [X] T003 Commande `pnpm data:votes fetch|search` et index local : `scripts/data/votes.ts`.
- [X] T004 `assembleeId` dans le schéma et pour les six candidats concernés.
- [X] T005 Tests sur archives fictives : `scripts/data/votes.test.ts`.
- [X] T006 SC-001 sur échantillon : 14 votes de candidats comparés à 8 pages officielles, 0 écart.
- [X] T007 Mode d'emploi dans `data/README.md` et renvoi dans le skill de recherche.

## Lot B — campagne (US1, PR de données)

- [X] T010 [P] Delphine Batho : 54 positions manquantes de la banque active.
- [X] T011 [P] Gabriel Attal (30) et Fabien Roussel (20).
- [X] T012 [P] Nicolas Dupont-Aignan (16), Jean-Luc Mélenchon (16) et Marine Le Pen (7).
- [X] T013 Chercher, pour les mêmes candidats, les votes qui contredisent une position publiée (FR-009).
- [X] T014 Soumettre au propriétaire les sept positions à ±2 fondées sur des votes seuls. Tranché le 2026-12-22 (décisions dans la spec).
- [X] T015 Règle `VOTE-CAP` (R5), test et fixture de violation. Dépend de T014. Doit admettre l'exception motivée décidée en T014 (Retailleau, imprescriptibilité). Fait le 2026-12-22 : champ `voteCapException` (`by`, `at`, `reason`), forme choisie par le propriétaire (décisions dans la spec).
- [X] T016 Vérification indépendante, relecture, rapport de couverture avant et après pour les 17 candidats (FR-010). Vérification et rapport faits le 2026-12-21 (`data/relectures/2026-12-21-votes-lot-b.md`) ; relecture et arbitrages faits le 2026-12-22 (31 positions relues).

T010 à T012 sont confiées à trois agents : journaux et preuves dans des fichiers propres à chaque candidat, positions en brouillon seulement.

## Lot C — affichage (US2)

- [X] T020 [P] Contrat et schéma du vote et de la répartition du groupe dans le fichier détail. Fait le 2026-12-22 : [contracts/vote-detail.md](contracts/vote-detail.md), bloc `vote` des sources, table `groupes-parlementaires.yaml`, règle `VOTE-SRC`, commande `data:votes annotate [--check]`.
- [X] T021 `PositionEvidence` : objet, date, sens du vote, répartition du groupe ; story et test. Fait avec le composant `VoteContext`, aussi rendu dans `PositionCard`.
- [X] T022 Test SC-003 : sans les données de groupe, scores, rangs et couverture identiques (`main.json` identique octet pour octet, `build.test.ts`).
- [ ] T023 US2 scénario 2 (vote d'un groupe lié au parti d'un candidat sans vote nominatif, position inconnue) : reporté par le propriétaire le 2026-12-22, faute de choix éditorial par question et par candidat.

52 sources de scrutin annotées, 1 écartée (Le Pen absente du scrutin n° 1214, amendement Garot) ; dates des deux sources du scrutin n° 478 (Mélenchon) corrigées au 17 avril 2018 (page officielle). Échantillon de 5 blocs vérifié sur les pages officielles : 0 écart. Les blocs ne s'afficheront qu'à la prochaine version publiée (lot E).

## Lot D — banque (US3)

- [x] T030 Questions de réserve de Santé, Sécurité, Numérique et Société documentables par des votes. Deux atteignent 8 candidats : réseaux sociaux avant 15 ans, instruction en famille (`data/relectures/2026-12-22-votes-lot-d.md`).
- [x] T031 Nouvelles questions, seulement si 8 candidats sont documentables, dont 2 sans vote à l'Assemblée. Aucune ne remplit la condition.

## Lot E — publication

- [x] T040 Nouvelle version des données, entrée de journal, fixture de rejeu. Version 8 : k = 8, 88 questions, règles de sélection 4.
  - Mode court : 36 questions, 2 par thème, une seule liste pour les 816 triplets de sujets clés. `numerique-assouplir-regles-ia` n'en faisait pas partie ; elle passe en réserve (7 candidats, et le thème Numérique n'a plus besoin de complément).
  - Trois questions changent : `travail-durcir-indemnisation-chomage`, `numerique-reseaux-sociaux-moins-15-ans` et `transport-concurrence-ferroviaire` remplacent `travail-retraite-capitalisation`, `numerique-taxe-plateformes` et `transport-autoroutes-concedees-v2`.
  - Classés, min / médiane / max : court 12 / 14 / 14 (v7 : 10 / 13 / 13), complet 9 / 10 / 10 (v7 : 10 / 11 / 11). Delphine Batho entre en mode court (24/36) ; Édouard Philippe sort du mode complet (50/84, il en manque 1), comme Raphaël Glucksmann (50/84), déjà absent en v7.
  - Piste fermée : omnibus IA au Parlement européen, Glucksmann n'a pas voté le 26 mars 2026 et s'est abstenu le 16 juin (HowTheyVote 189384 et 193665) ; une abstention seule ne donne aucune position (FR-005).
