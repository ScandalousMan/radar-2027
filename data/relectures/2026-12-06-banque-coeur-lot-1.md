# Banque cœur 010, campagne lot 1 (2026-12-05 → 2026-12-06)

Cible : les 5 candidats déclarés les moins couverts sur les 100 questions cœur (Batho, Arthaud, Kazib, Asselineau, Philippe).

## Méthode

- Recherche (T014) : `french-political-research-orchestrator`, une mission PERSONALITY par candidat confiée à `french-political-source-researcher`, limitée aux paires cœur ouvertes. Journaux `2026-12-05-coeur-<id>-lot-1` ; 168 preuves, lacunes NOT_FOUND / NO_PERSONAL_POSITION consignées (paires « épuisées »).
- Transcription (T015) : script de l'agent, sans API. Ne sont retenues que les preuves POSITION de qualification EXPLICIT_* ou QUALIFIED_*, d'attribution personnelle (propos, document, acte signé ou vote nominatif), en VERIFIED_QUOTE, sur une question cœur sans position, avec citation retrouvée dans le cache. Par paire : la preuve la plus récente et la plus directe fournit citation et valeur (valeur suggérée par le chercheur, sinon ±2 si explicite, ±1 si qualifiée) ; les preuves concordantes s'ajoutent aux sources. 99 brouillons.
  - Écartées avant transcription (60) : 25 AMBIGUOUS, 23 NO_DIRECT_EVIDENCE, 1 CONDITIONAL_POSITION, 6 positions de parti, 1 position gouvernementale, 3 paraphrases, 1 citation non vérifiée.
  - Conflit (1) : Batho × `energie-accelerer-eolien-terrestre`. Sa loi sur la saturation paysagère (2026) et son amendement de saturation visuelle (2022) vont contre ; la suppression de l'avis conforme des ABF (2022) va pour. Pas de sens net : aucune position, la paire reste ouverte.
- Vérification indépendante (T016) : un sous-agent par candidat, sans voir la valeur proposée. Il vérifie la citation mot pour mot dans le cache, le caractère personnel (cosignature de groupe = position personnelle, valeur pleine), donne sa valeur ou écarte la position et rédige la justification.
  - 61 concordantes, 15 divergentes sur l'intensité seulement (jamais sur le sens), 23 écartées.
  - Arbitrage de l'agent sur les divergences : valeur forte (±2) seulement si la source est explicite et couvre tout l'énoncé, sinon ±1. Deux positions de confiance faible abaissées à −1 (Kazib, logement social et autoroutes). Deux retirées : Batho, autoroutes (simple contre-exemple, 2014) ; Arthaud, université sans sélection (constat d'une colère, pas une position).
  - Sources signées vérifiées pour Arthaud : éditoriaux, communiqué et brochure de 2026 sont signés de son nom.
- Validation : 74 positions, plus de 10, donc validation automatisée au nom d'adrien après la vérification (règle du 2026-11-26) ; `pnpm data:validate` : 0 violation.

## Résultat (SC-004)

| Candidat | Renseignées avant → après | Épuisées | Ouvertes |
|---|---|---|---|
| Delphine Batho | 11 → 35 | 58 | 7 |
| Nathalie Arthaud | 22 → 38 | 28 | 34 |
| Anasse Kazib | 23 → 39 | 50 | 11 |
| François Asselineau | 39 → 47 | 31 | 22 |
| Édouard Philippe | 40 → 50 | 42 | 8 |

Sur les 17 candidats de départ : 836 → 910 paires renseignées et 116 → 310 épuisées, soit 268 paires passées à renseignée ou épuisée (objectif ≥ 100 atteint). Avec Dominique de Villepin (18 déclarés, objectif 15 par question) : 3 questions sur 100 à l'objectif, 580 paires ouvertes, dont les 100 de Villepin.

## Positions validées

| Candidat | Question | Valeur | Vérif. | Ancien |
|---|---|---|---|---|
| Kazib | defense-armes-ukraine | −2 | −2 |  |
| Kazib | economie-reduire-nombre-fonctionnaires | −2 | −2 |  |
| Kazib | energie-nouveaux-reacteurs-au-dela-epr2 | −1 | −2 |  |
| Kazib | fiscalite-taxe-benefices-exceptionnels | +1 | +1 |  |
| Kazib | fiscalite-reduire-allegements-cotisations | +1 | +1 |  |
| Kazib | immigration-voies-legales-travail-ue | +1 | +1 |  |
| Kazib | immigration-visas-professions-qualifiees-v2 | +1 | +1 |  |
| Kazib | immigration-titre-sejour-longue-duree | +1 | +1 |  |
| Kazib | immigration-amende-sejour-irregulier | −2 | −2 |  |
| Kazib | immigration-regroupement-familial-ressources | −2 | −2 |  |
| Kazib | societe-interdire-voile-mineures-espace-public | −2 | −2 |  |
| Kazib | transport-autoroutes-concedees-v2 | −1 | −2 |  |
| Kazib | transport-subventionner-fret-ferroviaire | +1 | +1 |  |
| Kazib | travail-duree-travail-accord-entreprise | −2 | −2 |  |
| Kazib | immigration-francais-prioritaires-logement-social | −1 | −2 |  |
| Kazib | travail-retraite-capitalisation | −2 | −2 | oui |
| Batho | travail-durcir-indemnisation-chomage | −1 | −2 |  |
| Batho | fiscalite-reduire-allegements-cotisations | +1 | +1 |  |
| Batho | economie-controle-rachats-etrangers | +1 | +1 |  |
| Batho | environnement-calendrier-logements-mal-isoles | +2 | +2 |  |
| Batho | energie-supprimer-aides-solaire-eolien | −1 | −2 |  |
| Batho | societe-aide-active-a-mourir | +1 | +2 |  |
| Batho | travail-retraite-au-dela-64-ans | −2 | −2 |  |
| Batho | defense-reduire-budget-armees | −2 | −2 |  |
| Batho | energie-reduire-part-nucleaire | +2 | +2 | oui |
| Batho | energie-nouveaux-reacteurs-au-dela-epr2 | −2 | −2 |  |
| Batho | fiscalite-impot-fortune-retabli | +2 | +2 | oui |
| Batho | environnement-taxe-carbone-importations | +2 | +2 | oui |
| Batho | economie-participations-etat-industrie | +1 | +1 |  |
| Batho | institutions-autonomie-fiscale-collectivites | +1 | +1 |  |
| Batho | sante-centres-sante-publics | +1 | +1 |  |
| Batho | environnement-supprimer-zfe | −1 | −1 |  |
| Batho | international-utiliser-avoirs-russes-geles | +2 | +2 |  |
| Batho | securite-reconnaissance-faciale-police | −1 | −1 | oui |
| Batho | securite-recepisse-controles-identite | +2 | +2 |  |
| Batho | education-universite-sans-selection | +2 | +2 | oui |
| Batho | international-aide-developpement-0-7 | +2 | +2 | oui |
| Batho | fiscalite-supprimer-impots-production | −1 | −1 | oui |
| Batho | economie-reduire-nombre-fonctionnaires | −1 | −1 |  |
| Batho | justice-peines-minimales-recidive | −1 | −1 | oui |
| Philippe | immigration-denoncer-accord-franco-algerien-1968 | +2 | +2 |  |
| Philippe | environnement-calendrier-logements-mal-isoles | −2 | −2 |  |
| Philippe | fiscalite-reduire-droits-succession | +1 | +1 |  |
| Philippe | fiscalite-baisse-prelevements-obligatoires | +1 | +1 |  |
| Philippe | institutions-proportionnelle-legislatives | +1 | +1 | oui |
| Philippe | democratie-referendum-initiative-citoyenne | −2 | −2 | oui |
| Philippe | travail-smic-au-dela-inflation | −2 | −2 | oui |
| Philippe | transport-petites-lignes-maintenues | +1 | +1 | oui |
| Philippe | energie-petits-reacteurs-modulaires | +1 | +1 |  |
| Philippe | economie-controle-rachats-etrangers | +1 | +1 |  |
| Asselineau | institutions-supprimer-senat | −1 | −1 |  |
| Asselineau | democratie-referendum-politique-immigration | +2 | +2 |  |
| Asselineau | agriculture-pesticides-moitie-2030 | +1 | +1 |  |
| Asselineau | agriculture-prix-plancher-agricoles | +2 | +2 | oui |
| Asselineau | defense-renoncer-modernisation-dissuasion | −2 | −2 |  |
| Asselineau | education-universite-sans-selection | +1 | +1 | oui |
| Asselineau | fiscalite-reduire-allegements-cotisations | −1 | −1 |  |
| Asselineau | institutions-competences-retour-etat-v2 | +1 | +1 | oui |
| Arthaud | immigration-francais-prioritaires-logement-social | −2 | −2 |  |
| Arthaud | immigration-regroupement-familial-ressources | −1 | −1 |  |
| Arthaud | immigration-supprimer-droit-du-sol | −2 | −2 |  |
| Arthaud | immigration-denoncer-accord-franco-algerien-1968 | −2 | −2 |  |
| Arthaud | immigration-vote-local-etrangers-v2 | +2 | +2 | oui |
| Arthaud | institutions-proportionnelle-legislatives | +1 | +1 | oui |
| Arthaud | economie-nationaliser-arcelormittal | −1 | −1 |  |
| Arthaud | economie-participations-etat-industrie | −1 | −1 |  |
| Arthaud | sante-regulation-installation-medecins | +1 | +1 |  |
| Arthaud | sante-centres-sante-publics | +1 | +1 |  |
| Arthaud | travail-retraite-capitalisation | −2 | −2 |  |
| Arthaud | travail-duree-travail-accord-entreprise | −1 | −2 |  |
| Arthaud | democratie-referendum-initiative-citoyenne | −1 | −1 | oui |
| Arthaud | societe-interdire-voile-mineures-espace-public | −1 | −2 |  |
| Arthaud | immigration-ame-soins-urgents | −2 | −2 |  |
| Arthaud | immigration-amende-sejour-irregulier | −2 | −2 |  |

### Écartées par la vérification

- Kazib, defense-renoncer-modernisation-dissuasion : Dissolution de la « machine de guerre » sans mention du nucléaire ni de la dissuasion; inférence trop lointaine.
- Kazib, international-primaute-loi-nationale-v2 : Rejette à la fois les partisans de l'UE et les souverainistes; ne se prononce pas sur la primauté du droit.
- Kazib, international-renegocier-traites-competences : Défend une Europe des travailleurs par le renversement du système, non une renégociation des traités pour rendre des compétences aux États.
- Kazib, securite-pouvoirs-polices-municipales : Propos sur la police nationale et dissolution de la police de Carcassonne; rien sur les pouvoirs d'enquête des polices municipales.
- Kazib, societe-signes-religieux-competitions-sportives : Dénonce des lois racistes en général; aucun propos sur le sport ni les signes religieux en compétition.
- Kazib, justice-courtes-peines-alternatives : Critique la prison pour petits délits sans proposer de peines alternatives; sens indéterminé.
- Batho, immigration-regularisation-metiers-tension : Reporterre (11 septembre 2021) : elle critique les régularisations au compte-goutte, y compris pour le travail, sans proposer de régulariser les métiers en tension ; ancien
- Batho, economie-prix-energie-reglementes : Audition à l'Assemblée nationale (9 février 2023) : elle vise les tarifs réglementés des entreprises et collectivités, non ceux des ménages ; ancien
- Batho, defense-armes-ukraine : Assemblée nationale (12 mars 2025) : elle vote « Pour » une résolution de soutien à l'Ukraine, sans que le texte en cache précise des livraisons d'armes supplémentaires
- Batho, securite-hausse-effectifs-police : Assemblée nationale (16 mars 2011) : elle critique la suppression de 9 564 postes de policiers et gendarmes, sans chiffrer une hausse d'effectifs ; ancien
- Philippe, immigration-regularisation-metiers-tension : Rejette la régularisation massive et préfère des quotas, mais ne se prononce pas sur la régularisation ciblée des métiers en tension ; inférence trop lointaine
- Philippe, immigration-titre-sejour-longue-duree : Vise à réduire le nombre de titres délivrés, sans traiter de la facilité d'accès à un titre de longue durée pour étrangers en situation régulière ; rapport insuffisant
- Philippe, institutions-competences-retour-etat-v2 : Confie des compétences logement aux maires (décentralisation) ; rien sur un transfert des collectivités vers l'État ; rapport insuffisant
- Philippe, democratie-referendum-exceptionnel : Dit le référendum utile mais pas sur tous sujets ni dans toutes conditions ; ne dit pas qu'il doit rester exceptionnel ; sens indéterminé
- Philippe, defense-armes-ukraine : Soutien à Kiev sans conditions, mais aucune mention de livraisons d'armes ni d'augmentation ; inférence trop lointaine
- Asselineau, fiscalite-impot-fortune-retabli : Impôt exceptionnel ponctuel sur quelques dizaines de grandes fortunes : pas un impôt sur la fortune rétabli incluant les actifs financiers.
- Asselineau, international-aide-developpement-0-7 : Favorable à certaines aides bénéficiant à l'économie française, sans lien clair avec l'objectif de 0,7 % du RNB.
- Asselineau, economie-baisse-depense-publique : Il propose de couper certaines dépenses (envoyées à l'étranger) mais défend ailleurs des hausses de budgets : pas de position sur la dépense publique en proportion du PIB.
- Asselineau, international-renegocier-traites-competences : Le candidat propose la sortie de l'UE (article 50) et non la renégociation des traités ; inférence trop lointaine.
- Arthaud, immigration-titre-sejour-longue-duree : Critique la baisse des renouvellements de titres de séjour ; ne traite pas du titre de longue durée, inférence trop lointaine.
- Arthaud, international-reconnaissance-etat-palestine : Éditorial de Lutte ouvrière (22 septembre 2025) : reconnaissance jugée « tardive et hypocrite », sans dire si la reconnaissance elle-même était juste ; sens indéterminé.
- Arthaud, immigration-visas-professions-qualifiees-v2 : Quote centrée sur les visas des Algériens, sans lien avec les professions qualifiées ; inférence trop lointaine.
- Arthaud, agriculture-alleger-normes-agricoles : Quote sur les méga-bassines et la minorité de gros producteurs, sans lien direct avec un allègement des normes environnementales agricoles.
