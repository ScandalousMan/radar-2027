# Spec 014, lot B : positions manquantes cherchées par les votes (2026-12-21)

## Périmètre

Les 143 positions manquantes des six candidats qui ont été députés, sur les 87 questions publiées en v7 : Batho 54, Attal 30, Roussel 20, Dupont-Aignan 16, Mélenchon 16, Le Pen 7. Trois agents de recherche (missions dans `data/campagnes/2026-12-21-votes-lot-b-{a,b,c}.md`), un journal par mission (`data/recherche/journaux/2026-12-21-votes-lot-b-*`). Chaque question a une ligne de bilan dans son journal, preuve ou absence, avec les termes cherchés (SC-002).

Le rapport des trous compte aujourd'hui 115 questions actives ; les 28 non publiées en v7 (92 manques pour ces six candidats) sont hors du lot.

## Vérification indépendante

Par script, sur les 45 preuves créées le 2026-12-21 :

- chaque citation se retrouve dans le texte en cache de sa source (0 écart) ;
- chaque scrutin cité a été relu dans les archives officielles en cache : le sens du vote du candidat est celui que dit la preuve (0 écart).

Puis relecture du fond, question par question : la mesure votée ou dite est-elle celle de l'énoncé, et la valeur respecte-t-elle les règles (vote seul ±1, abstention seule rien, vote de groupe jamais, lectures multiples comptées une fois) ?

## Positions transcrites en brouillon (22)

| Candidat | Question | Valeur | Fondement |
|---|---|---|---|
| Batho | travail-retraite-62-ans | +2 | PPL 959 et 1154 cosignées, vote 17/2257 |
| Batho | transport-concurrence-ferroviaire | −1 | amendement 133 cosigné, vote 15/942 (ancienne) |
| Batho | sante-hausse-franchises-medicales | −1 | vote seul 17/3598 |
| Batho | democratie-referendum-exceptionnel | −1 | Reporterre 2021 (ancienne) |
| Batho | immigration-regularisation-cinq-ans | +1 | amendement 356 cosigné, 2018 (ancienne) |
| Batho | energie-suspendre-nouvelles-eoliennes | −1 | amendement CD930, 2022 |
| Batho | securite-pouvoirs-polices-municipales | −1 | question au Gouvernement, 2011 (ancienne) |
| Attal | environnement-calendrier-logements-mal-isoles | +1 | vote seul 17/660-661 |
| Attal | travail-retraite-62-ans | −2 | site de campagne 2026 (« seule comptera la durée de cotisation »), vote 17/217 |
| Attal | transport-concurrence-ferroviaire | +1 | vote seul 15/477-942 (ancienne) |
| Attal | institutions-competences-retour-etat-v2 | −1 | site de campagne 2026 |
| Attal | sante-regulation-installation-medecins | −1 | site de campagne 2026 |
| Roussel | societe-aide-active-a-mourir | +1 | vote 16/4034, franceinfo 2022 (paraphrase) |
| Roussel | energie-supprimer-aides-solaire-eolien | −1 | programme 2022 |
| Dupont-Aignan | travail-durcir-indemnisation-chomage | −2 | communiqués 2019 et 2021 (ancienne) |
| Dupont-Aignan | sante-hausse-franchises-medicales | −1 | discours de censure, 2024 |
| Mélenchon | institutions-supprimer-senat | +2 | amendement 1272 cosigné, 2018 (ancienne) |
| Mélenchon | justice-arret-construction-prisons | +1 | amendement 279 cosigné, 2018 (ancienne) |
| Mélenchon | securite-pouvoirs-polices-municipales | −2 | amendement 737 cosigné, 2020 (ancienne) |
| Mélenchon | immigration-condamnes-perte-titre-sejour | −1 | vote seul 15/478 (ancienne) |
| Mélenchon | societe-signes-religieux-universite | −1 | votes 15/3351-3352, même séance, un seul vote (ancienne) |
| Le Pen | sante-hausse-franchises-medicales | −1 | vote seul 17/3598 |

## Écartés, à arbitrer

- **Batho**, comparution immédiate des mineurs et sanction des parents : −1 chacune sur un seul vote contre l'ensemble d'une loi à plusieurs mesures (17/1624). Le vote ne porte pas sur la mesure seule.
- **Batho**, preuves antérieures jamais transcrites : régularisation dans les métiers en tension (+1), prix réglementés de l'énergie (+1, faible), autoroutes concédées (−1, à confirmer), effectifs de police (+1, prudent) ; dissuasion (vote de la LPM, −1 ou rien).
- **Attal**, reconnaissance faciale : +1 proposé, mais le propos vise l'identification après les faits, pas le temps réel. Bénéfices exceptionnels et AME : −1 sur des preuves antérieures. Prix réglementés : ambigu.
- **Roussel** : armes à l'Ukraine (signalement), retenues d'eau (conditionnel), dissuasion (−1 conditionnel), reconnaissance faciale (−1 sur preuves antérieures).
- **Mélenchon**, dissuasion : l'amendement de 2018 (composante océanique « modernisée ») contredit la preuve de 2022 pour le désarmement nucléaire (`defense-008`).
- **Le Pen** : installation des médecins (signalement) ; fret ferroviaire (+1 pour l'objectif, rien sur la subvention) ; IA et reconnaissance faciale (paraphrases d'un média seulement).
- **Amendement RN n° 1663**, signé « M. Lioret et les membres du groupe » sans liste nominative : vaut-il cosignature personnelle ?

## Signalements ouverts (5)

Roussel artificialisation (POSITION_REVIEW) et Ukraine ; Dupont-Aignan uniforme (POSITION_REVIEW, vote 16/830 contre sa position à +2) ; Le Pen installation des médecins ; Batho retraite (vote contre la PPL du RN).

## Votes contre des positions publiées (T013)

Une contradiction nette : Dupont-Aignan sur l'uniforme. Deux tensions : Roussel sur l'artificialisation, Batho sur la retraite. Contrôle limité aux votes sur l'ensemble d'un texte et aux amendements des thèmes du lot, pas à tous les votes.

## Couverture, 87 questions publiées, 17 candidats déclarés (FR-010)

| Candidat | Avant (positions relues) | Après validation des brouillons | Gain |
|---|---|---|---|
| Delphine Batho | 33/87 (38%) | 40/87 (46%) | +7 |
| Dominique de Villepin | 35/87 (40%) | 35/87 (40%) | — |
| Nathalie Arthaud | 37/87 (43%) | 37/87 (43%) | — |
| Anasse Kazib | 37/87 (43%) | 37/87 (43%) | — |
| François Asselineau | 49/87 (56%) | 49/87 (56%) | — |
| Édouard Philippe | 51/87 (59%) | 51/87 (59%) | — |
| Raphaël Glucksmann | 53/87 (61%) | 53/87 (61%) | — |
| Juan Branco | 57/87 (66%) | 57/87 (66%) | — |
| Gabriel Attal | 57/87 (66%) | 62/87 (71%) | +5 |
| Florian Philippot | 62/87 (71%) | 62/87 (71%) | — |
| Bruno Retailleau | 63/87 (72%) | 63/87 (72%) | — |
| Éric Zemmour | 63/87 (72%) | 63/87 (72%) | — |
| David Lisnard | 65/87 (75%) | 65/87 (75%) | — |
| Fabien Roussel | 67/87 (77%) | 69/87 (79%) | +2 |
| Nicolas Dupont-Aignan | 71/87 (82%) | 73/87 (84%) | +2 |
| Jean-Luc Mélenchon | 71/87 (82%) | 76/87 (87%) | +5 |
| Marine Le Pen | 80/87 (92%) | 81/87 (93%) | +1 |

17 candidats déclarés.

Les brouillons ne comptent qu'après relecture. Bilan : 22 positions transcrites, les cas écartés ci-dessus restent à arbitrer ; les autres questions sont restées sans preuve utilisable, surtout parce qu'aucun scrutin ne vise la mesure. Batho reste sous 60 %.

## Arbitrages d'adrien (2026-12-22)

- Les 22 brouillons passent en `reviewed` (validation automatisée après vérification par script).
- 9 positions ajoutées et relues : Batho comparution immédiate −1, sanction des parents −1 (vote sur l'ensemble admis quand la mesure est l'objet du texte), prix réglementés +1 ; Attal reconnaissance faciale +1, taxe sur les bénéfices exceptionnels −1, AME −1 ; Roussel dissuasion −1, reconnaissance faciale −1, armes à l'Ukraine −1 (propos de 2024 retenu).
- Aucune position : Mélenchon dissuasion (contradiction ouverte), Le Pen fret et installation des médecins (signalement ouvert), Batho métiers en tension, autoroutes, effectifs de police et dissuasion, Roussel retenues d'eau.
- Valeurs gardées, signalements clos : Dupont-Aignan uniforme +2, Roussel artificialisation −1, Batho retraite à 62 ans +2.
- Une signature « M. X et les membres du groupe », sans liste nominative, n'est pas une cosignature personnelle.
