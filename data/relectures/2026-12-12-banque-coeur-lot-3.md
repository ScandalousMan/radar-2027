# Banque cœur 010, campagne lot 3 (2026-12-07 → 2026-12-12)

Cible : les 7 candidats qui avaient le plus de paires ouvertes : Dupont-Aignan (39), Lisnard (38), Roussel (37), Zemmour (32), Le Pen (32), Retailleau (31) et Mélenchon (31), soit 240 paires.

## Méthode

Même méthode que les lots 1 et 2 (data/relectures/2026-12-06-banque-coeur-lot-1.md et -lot-2.md).

- Recherche : `french-political-research-orchestrator`, qui a délégué à `french-political-source-researcher` 14 missions PERSONALITY, deux par candidat, limitées aux paires cœur ouvertes. La mission -a couvre international, défense, démocratie, institutions, énergie, économie, fiscalité, travail et numérique ; la -b couvre le reste. Journaux : `2026-12-07-coeur-<id>-lot-3-{a,b}`.
  - Deux limites d'usage (7 et 8 décembre) et le plafond de recherches web ont coupé plusieurs missions. Elles ont été reprises dans le même journal (Mélenchon -a, Dupont-Aignan -b, Lisnard -b, Roussel -b, Le Pen -b) ou relancées de zéro (Le Pen -a, Retailleau -a).
  - Contrôle de suffisance par script : chaque lacune NOT_FOUND ou NO_PERSONAL_POSITION cite au moins 2 requêtes ciblées ; aucune requête des journaux antérieurs de ces candidats n'est rejouée. Lisnard -b et Roussel -b ont été complétées à la reprise.
  - L'orchestrateur a remplacé des ancres YAML (`&id001`) produites par un outil de sérialisation par leurs valeurs littérales, sans changer les données.
  - Arbitrage de l'agent principal : Roussel -a avait clos deux paires par une lacune NO_PERSONAL_POSITION alors que leurs seules preuves sont des CONDITIONAL_POSITION (dissuasion, armes pour l'Ukraine). Suivant la règle du lot 2, ces deux lacunes ont été retirées : les paires restent ouvertes.
- Transcription : même script, sans API ni `data:extract`, limité aux preuves des journaux du lot 3 (POSITION, EXPLICIT_* ou QUALIFIED_*, attribution personnelle, VERIFIED_QUOTE, question cœur sans position, citation retrouvée dans le cache). Résultat : 98 brouillons.
  - Écartées avant transcription (94) : 31 NO_DIRECT_EVIDENCE, 28 AMBIGUOUS, 6 CONDITIONAL_POSITION, 9 positions de parti, de groupe ou de coalition, 4 attributions par un tiers, 8 paraphrases, 8 citations non vérifiées.
  - Conflit (1) : Dupont-Aignan × `environnement-taxe-carbone-importations`. Sa proposition de loi de 2018 taxe les importations selon leur empreinte carbone ; sa page agriculture de 2026 range le MACF sur les engrais parmi les contraintes des exploitations. L'orchestrateur juge la seconde preuve plutôt ambiguë, mais aucune position n'est posée : la paire reste ouverte.
- Vérification indépendante : 7 sous-agents sonnet, un par candidat, qui ne voient pas la valeur proposée (même consigne qu'aux lots 1 et 2). Résultat : 59 concordantes, 23 divergentes sur l'intensité seulement (jamais sur le sens), 16 écartées.
  - Arbitrage de l'agent, même règle : ±2 seulement si la source est explicite et couvre tout l'énoncé, sinon ±1 ; une opposition seulement déduite d'un engagement contraire vaut ±1.
    - Ramenées à ±1 : Lisnard (Palestine « sans contrepartie », surtaxe d'IS, budget des armées, courtes peines), Roussel (dépense publique, audiovisuel public), Mélenchon (audiovisuel public, champ du référendum déduit du RIC, normes agricoles), Le Pen (compétences rendues à l'État, 2017 ; marché de l'électricité, mesure de 2022 nuancée ensuite ; surtranspositions agricoles ; moratoire général des visas de 2017).
    - Portées à ±2 sur l'avis du vérificateur : Retailleau (vote nominatif contre la nationalisation d'ArcelorMittal), Lisnard (suppression de l'IFI), Zemmour (taxe des « superprofits » jugée « grotesque »), Roussel (amendement cosigné rétablissant la CVAE), Le Pen (opposition à la concurrence ferroviaire, 2018), Dupont-Aignan (renégociation totale des traités, ISF rétabli, réductions automatiques de peine).
  - Retirée par l'agent (1) : Le Pen × `economie-reduire-nombre-fonctionnaires`. La validation a relevé des preuves contraires (economie-002 et -003) ; comme pour les conflits, la paire reste ouverte.
  - Réintégrée par l'agent (1) : Lisnard × `immigration-denoncer-accord-franco-algerien-1968`, à +1. Le vérificateur l'avait écartée au seul motif que la page « Programme 2027 » de Nouvelle Énergie ne porte pas son nom ; or 51 positions reviewed de Lisnard citent déjà ces pages comme son programme. « Revenir sur » l'accord est moins net que « dénoncer » : +1. Ses deux autres positions tirées de ces pages (visas qualifiés, pesticides) restent écartées pour leur contenu.
- Preuves historiques : comme au lot 1, elles sont transcrites et les sources toutes antérieures à 2022 portent `old: true`.
- Validation : 82 positions, soit plus de 10, donc validation automatisée au nom d'adrien après la vérification (règle du 2026-11-26). Elle est enregistrée par `pnpm data:review … --by adrien --date 2026-12-12`. `pnpm data:validate` : 0 violation ; `pnpm verify` vert.

## Résultat

| Candidat | Renseignées avant → après | Épuisées avant → après | Ouvertes avant → après |
|---|---|---|---|
| Nicolas Dupont-Aignan | 61 → 75 | 0 → 21 | 39 → 4 |
| David Lisnard | 57 → 69 | 5 → 24 | 38 → 7 |
| Fabien Roussel | 57 → 69 | 6 → 23 | 37 → 8 |
| Éric Zemmour | 61 → 70 | 7 → 25 | 32 → 5 |
| Marine Le Pen | 66 → 86 | 2 → 12 | 32 → 2 |
| Bruno Retailleau | 57 → 65 | 12 → 29 | 31 → 6 |
| Jean-Luc Mélenchon | 69 → 76 | 0 → 15 | 31 → 9 |

Sur l'ensemble :
- paires renseignées : 965 → 1 047 ;
- paires épuisées : 483 → 600 ;
- paires ouvertes : 352 → 153, soit 199 paires passées à renseignée ou épuisée ;
- questions à l'objectif (15 sur 18) : 5 → 7 ; saturées sous l'objectif : 4 → 20.

## Points laissés ouverts

- Conflits et contradictions : Dupont-Aignan (taxe carbone aux frontières), Le Pen (fonctionnaires). Signalements proposés par l'orchestrateur mais non écrits (UNRESOLVED_CONTRADICTION pour Dupont-Aignan, jugé fragile).
- Roussel : dissuasion et armes pour l'Ukraine (positions conditionnelles).
- Retailleau : participations de l'État, contrôle des rachats étrangers, concurrence ferroviaire (preuves seulement historiques), Smic, prix planchers.
- Mélenchon : dissuasion, Palestine, accord de 1968, voile des mineures, signes religieux dans le sport.
- Homonyme : l'amendement n° 26 signé « M. Roussel » sans prénom (agriculture-002) n'est pas transcrit ; les PPL n° 2311 et 2505 sont de Fabrice Roussel.
- Registre de sources à nettoyer, signalé par l'orchestrateur, sans modification manuelle de data/corpus/sources/ :
  - Dupont-Aignan : titre « TASS test », question orale n° 116 mal datée, trois sources vides ou en JSON brut inutilisées ;
  - Le Pen : titre de la PPR n° 1778, scrutin n° 3260 tronqué et en doublon ;
  - Retailleau : caches partiels de plusieurs mesures du projet 2027, titres abrégés des scrutins n° 59 et 202, audition datée du 27/11 au lieu du 28/11/2024 ;
  - Zemmour : programme européen 2024 enregistré deux fois ;
  - dates approximatives chez Roussel, Lisnard, Mélenchon ;
  - accès refusés non contournés : Europe 1, France 24, Telquel.
- Incident : une mission Lisnard a tenté de contourner un 403 en changeant les en-têtes HTTP ; l'environnement l'a refusé et la source est consignée comme inaccessible.

## Positions validées

| Candidat | Question | Valeur | Vérif. | Ancien |
|---|---|---|---|---|
| Retailleau | international-sortir-marche-europeen-electricite | −2 | −2 |  |
| Retailleau | democratie-referendum-politique-immigration | +2 | +2 |  |
| Retailleau | energie-petits-reacteurs-modulaires | +1 | +1 |  |
| Retailleau | economie-nationaliser-arcelormittal | −2 | −2 |  |
| Retailleau | immigration-regroupement-familial-ressources | +2 | +2 |  |
| Retailleau | immigration-denoncer-accord-franco-algerien-1968 | +2 | +2 |  |
| Retailleau | immigration-ame-soins-urgents | +1 | +1 |  |
| Retailleau | societe-signes-religieux-competitions-sportives | +2 | +2 |  |
| Lisnard | international-aide-developpement-0-7 | −2 | −2 |  |
| Lisnard | international-reconnaissance-etat-palestine | −1 | −2 |  |
| Lisnard | international-sortir-marche-europeen-electricite | +1 | +1 |  |
| Lisnard | fiscalite-impot-fortune-retabli | −2 | −2 |  |
| Lisnard | fiscalite-reduire-allegements-cotisations | −1 | −1 |  |
| Lisnard | fiscalite-taxe-benefices-exceptionnels | −1 | −2 |  |
| Lisnard | defense-reduire-budget-armees | −1 | −2 |  |
| Lisnard | democratie-referendum-politique-immigration | +2 | +2 |  |
| Lisnard | immigration-denoncer-accord-franco-algerien-1968 | +1 | écartée |  |
| Lisnard | societe-signes-religieux-competitions-sportives | +2 | +2 |  |
| Lisnard | environnement-assouplir-artificialisation | +2 | +2 |  |
| Lisnard | justice-courtes-peines-alternatives | −1 | −2 |  |
| Zemmour | travail-retraite-au-dela-64-ans | +1 | +1 |  |
| Zemmour | democratie-referendum-politique-immigration | +2 | +2 |  |
| Zemmour | economie-reduire-nombre-fonctionnaires | +2 | +2 |  |
| Zemmour | economie-privatiser-audiovisuel-public | +1 | +1 |  |
| Zemmour | fiscalite-taxe-benefices-exceptionnels | −2 | −2 |  |
| Zemmour | immigration-denoncer-accord-franco-algerien-1968 | +2 | +2 |  |
| Zemmour | immigration-francais-prioritaires-logement-social | +2 | +2 |  |
| Zemmour | societe-interdire-voile-mineures-espace-public | +1 | +1 |  |
| Zemmour | societe-signes-religieux-competitions-sportives | +1 | +1 |  |
| Roussel | economie-baisse-depense-publique | −1 | −2 |  |
| Roussel | economie-nationaliser-arcelormittal | +2 | +2 |  |
| Roussel | economie-privatiser-audiovisuel-public | −1 | −2 |  |
| Roussel | fiscalite-supprimer-impots-production | −2 | −2 | oui |
| Roussel | fiscalite-baisse-impot-societes | −1 | −1 |  |
| Roussel | institutions-competences-retour-etat-v2 | −1 | −1 |  |
| Roussel | international-reconnaissance-etat-palestine | +1 | +1 |  |
| Roussel | international-sortir-marche-europeen-electricite | +1 | +1 | oui |
| Roussel | democratie-champ-referendum-inchange | −1 | −1 | oui |
| Roussel | travail-duree-travail-accord-entreprise | −1 | −1 |  |
| Roussel | justice-supprimer-reductions-automatiques | −2 | −2 | oui |
| Roussel | agriculture-alleger-normes-agricoles | −1 | −1 |  |
| Mélenchon | defense-dissuasion-protection-europe-v2 | −2 | −2 |  |
| Mélenchon | economie-alleger-regles-entreprises | −1 | −1 |  |
| Mélenchon | economie-privatiser-audiovisuel-public | −1 | −2 |  |
| Mélenchon | economie-nationaliser-arcelormittal | +2 | +2 |  |
| Mélenchon | international-sortir-marche-europeen-electricite | +1 | +1 |  |
| Mélenchon | democratie-champ-referendum-inchange | −1 | −2 |  |
| Mélenchon | agriculture-alleger-normes-agricoles | −1 | −2 |  |
| Le Pen | democratie-referendum-politique-immigration | +2 | +2 |  |
| Le Pen | economie-privatiser-audiovisuel-public | +2 | +2 |  |
| Le Pen | institutions-autonomie-fiscale-collectivites | −1 | −1 |  |
| Le Pen | institutions-supprimer-senat | −1 | −1 | oui |
| Le Pen | institutions-competences-retour-etat-v2 | +1 | +2 | oui |
| Le Pen | international-reconnaissance-etat-palestine | −2 | −2 |  |
| Le Pen | international-sortir-marche-europeen-electricite | +1 | +2 |  |
| Le Pen | defense-dissuasion-protection-europe-v2 | −1 | −1 |  |
| Le Pen | travail-retraite-capitalisation | +2 | +2 |  |
| Le Pen | travail-smic-au-dela-inflation | −1 | −1 |  |
| Le Pen | immigration-denoncer-accord-franco-algerien-1968 | +2 | +2 |  |
| Le Pen | immigration-francais-prioritaires-logement-social | +2 | +2 |  |
| Le Pen | transport-petites-lignes-maintenues | +1 | +1 |  |
| Le Pen | transport-concurrence-ferroviaire | −2 | −2 | oui |
| Le Pen | environnement-taxe-carbone-importations | +1 | +1 |  |
| Le Pen | environnement-assouplir-artificialisation | +2 | +2 |  |
| Le Pen | agriculture-pesticides-moitie-2030 | −1 | −1 |  |
| Le Pen | societe-signes-religieux-competitions-sportives | +1 | +1 |  |
| Le Pen | agriculture-alleger-normes-agricoles | +1 | +2 |  |
| Le Pen | immigration-visas-professions-qualifiees-v2 | −1 | −2 | oui |
| Dupont-Aignan | international-renegocier-traites-competences | +2 | +2 |  |
| Dupont-Aignan | international-sortir-marche-europeen-electricite | +2 | +2 |  |
| Dupont-Aignan | fiscalite-impot-fortune-retabli | +2 | +2 | oui |
| Dupont-Aignan | fiscalite-baisse-prelevements-obligatoires | +1 | +1 |  |
| Dupont-Aignan | economie-privatiser-audiovisuel-public | −1 | −1 |  |
| Dupont-Aignan | defense-dissuasion-protection-europe-v2 | −1 | −1 |  |
| Dupont-Aignan | democratie-referendum-politique-immigration | +2 | +2 | oui |
| Dupont-Aignan | energie-nouveaux-reacteurs-au-dela-epr2 | +2 | +2 |  |
| Dupont-Aignan | institutions-proportionnelle-legislatives | +1 | +1 | oui |
| Dupont-Aignan | immigration-visas-professions-qualifiees-v2 | −1 | −1 |  |
| Dupont-Aignan | education-universite-sans-selection | +1 | +1 | oui |
| Dupont-Aignan | justice-supprimer-reductions-automatiques | +2 | +2 | oui |
| Dupont-Aignan | securite-reconnaissance-faciale-police | −1 | −1 |  |
| Dupont-Aignan | societe-signes-religieux-competitions-sportives | +1 | +1 | oui |

### Écartées par la vérification

- Retailleau, international-reconnaissance-etat-palestine : Vote de 2021 sur une résolution relative à une solution à deux États, sans rapport direct avec la reconnaissance de septembre 2025.
- Lisnard, international-quitter-commandement-otan : Aucune mention du commandement intégré ; l'attachement à l'OTAN est seulement une inférence trop lointaine.
- Lisnard, institutions-proportionnelle-legislatives : Il énumère ce que réclament les partisans d'une VIe République et juge l'ensemble erroné ; pas de position nette sur la proportionnelle elle-même.
- Lisnard, immigration-visas-professions-qualifiees-v2 : Page de programme non signée, sans nom ni mention « mon programme » dans le texte ; les quotas ne signifient pas un assouplissement.
- Lisnard, agriculture-pesticides-moitie-2030 : Programme non signé ; « usage raisonné des phytosanitaires » ne dit rien d'une réduction de moitié.
- Zemmour, democratie-champ-referendum-inchange : Citation vague (favoriser l'usage du référendum) ; ne dit pas explicitement que le champ doit être étendu ; inférence indirecte.
- Zemmour, education-salaires-enseignants-15-pourcent : Revalorisation sans chiffre (carrières accélérées, primes au mérite) ; le seuil d'au moins 15 % pour tous n'est pas établi.
- Zemmour, education-postes-baisse-demographique : La citation porte sur la suspension des fermetures d'écoles rurales sans accord du maire, pas sur le maintien du nombre de postes d'enseignants.
- Mélenchon, fiscalite-baisse-impot-societes : Le programme prévoit une refonte et un barème progressif de l'impôt sur les sociétés, sans indiquer de baisse ni de hausse du taux : sens net indéterminé
- Mélenchon, immigration-regroupement-familial-ressources : La citation évoque seulement le respect du droit au regroupement familial ; aucune condition de ressources n'est abordée, l'inférence serait trop lointaine
- Mélenchon, immigration-asile-examen-hors-europe-v2 : La citation garantit le droit d'asile et le programme refuse le pacte européen, mais l'examen des demandes dans des centres hors de l'UE n'est pas abordé : inférence trop lointaine
- Mélenchon, securite-pouvoirs-polices-municipales : Le programme intègre les polices municipales à une police de proximité sans armes létales ; le livret 2022 exclut les enquêtes judiciaires pour celle-ci : pouvoirs d'enquête non abordés ou contraires, sens indéterminé
- Le Pen, defense-armes-ukraine : Parle d'aide financière, pas de livraisons d'armes; inférence trop lointaine
- Dupont-Aignan, fiscalite-reduire-allegements-cotisations : Debout la France, projet économie (novembre 2026) : exonérations ciblées de charges patronales (premier CDI, chômeur de longue durée) ; rien sur une réduction globale des allègements existants.
- Dupont-Aignan, transport-subventionner-fret-ferroviaire : Proposition de loi de 2018 : « développer massivement » le fret ferroviaire sur le modèle suisse, sans mention de subvention de l'État ni de concurrence avec la route ; inférence trop lointaine.
