# Compte rendu — 2026-12-05-coeur-delphine-batho-lot-1

Mode : PERSONALITY · Auteur : claude (sonnet) · Dates : 2026-12-05 → 2026-12-05 · État : completed (dernier passage : les 14 paires restantes traitées)

## 1. Périmètre de recherche
[Fait vérifié] 89 paires ouvertes (questions cœur) de `delphine-batho`, mode PERSONALITY. Reprise d'une mission interrompue : les requêtes du premier chercheur sont perdues et n'ont pas été reconstituées ; seule la relecture de ses 20 sources enregistrées est consignée (`EXISTING_CORPUS`). Mission arrêtée par limite de budget : 19 paires traitées, 70 non traitées.

[Fait vérifié] Second passage : 70 paires restantes ; les questions de l'énoncé sont cherchées en une seule direction (la position personnelle de Mme Batho), le mode n'étant pas THEMATIC. Requêtes ciblées avec l'identifiant de la question, dans NATIONAL_MEDIA, ASSEMBLEE_NATIONALE, PERSONAL_SITE (lecture complète du site), EXISTING_CORPUS, REGIONAL_MEDIA ; le moteur de recherche disponible ignore les opérateurs `site:` (aucun résultat de delphinebatho.fr), d'où la lecture directe du site par son API.

[Fait vérifié] Dernier passage : 14 paires restantes (economie, international, justice, societe, education, securite, numerique). Une seule direction de polarité (la position personnelle de Mme Batho). Requêtes ciblées avec l'identifiant de la question : recherche web généraliste (NATIONAL_MEDIA), recherches d'amendements (ASSEMBLEE_NATIONALE : signataires lus dans les PDF), questions écrites et au Gouvernement, scrutin nominatif n° 582, décision du Conseil constitutionnel (PARLIAMENTARY_ARCHIVES). Le budget de recherche web s'est épuisé en fin de passage.

## 2. Personnalités et thèmes couverts
Delphine Batho (candidate déclarée, Génération écologie, députée des Deux-Sèvres). Paires couvertes : travail (chômage, retraite), fiscalité (allègements, ISF), économie (rachats étrangers, prix réglementés, participations), environnement (calendrier DPE, taxe carbone aux frontières, ZFE), énergie (solaire/éolien, part du nucléaire, EPR2), société (aide à mourir), défense (budget), immigration (régularisation), international (marché électrique), institutions (autonomie fiscale), santé (centres de santé).

## 3. Sources consultées
[Fait vérifié] Textes bruts en cache : programme delphinebatho.fr (« La République terrestre », « La pleine santé »), entretiens Reporterre 2021 et 2026, audition du 9 février 2023, amendements AS1, 303, 38, 3, CD2, question écrite n° 4417, scrutins n° 468, 2107, 8280, 7905 (1243 et 988 lus, non utilisés). Rejetées : amendement n° 1665 (LFI, elle n'est pas signataire), PPL n° 768 (elle n'apparaît que dans la liste des membres du groupe), amendement n° 9 de la PPL 257 (autre groupe). Une source ajoutée via `pnpm data:source fetch` : amendement CD2.

[Fait vérifié] Second passage : lecture de tout le site delphinebatho.fr (API WordPress, 76 articles et pages), de 11 nouveaux documents de l'Assemblée nationale (résolutions n° 2225 et texte adopté n° 70, amendements n° 943, AE508, I-2066, CD930, CD597, 109, 812 ; liste nominative du scrutin n° 988) et de l'article de Lyon Capitale (17 octobre 2014). Écartés : PPL n° 1537, 1317, 236, 2167, 2231, PPLC n° 1374, 2260, amendement n° CE388 (Mme Batho non signataire), scrutin n° 4438 (nom absent), page Votons (comparateur, piste seulement ; aucune mesure utile).

[Fait vérifié] Dernier passage : décision n° 2007-554 DC (Conseil constitutionnel), questions au Gouvernement n° 3077 et 3462 (13e législature), scrutin n° 582 du 29 juin 2010 (lu, non retenu), question écrite n° 68600 (non retenue : personnels administratifs), amendements consultés sans signature de Mme Batho (n° 4994/AN/1, 2797/AN/332, 0628/AN/18, 0448/CL22, PLF II-1357, II-995, II-128, II-1883, CF829, 1906C/AN/674, 2247/AN/2876, 0324C/AN/3974, 0481/CSVIEECO/1207, 1191/AN/1113). Piste seule : votons-2027.fr (agrégateur, une mesure d'éducation sans rapport).

## 4. Citations et preuves ajoutées
- **delphine-batho-travail-001** · `travail-durcir-indemnisation-chomage` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · CURRENT · https://www.assemblee-nationale.fr/dyn/17/amendements/2805/CION-SOC/AS1.pdf · AS1 (exposé sommaire, premier alinéa)
  [Citation] « Le groupe Ecologiste et social s'oppose à la réduction de la durée d'indemnisation des demandeurs d'emploi suite à une rupture conventionnelle. »
- **delphine-batho-fiscalite-001** · `fiscalite-reduire-allegements-cotisations` · QUALIFIED_SUPPORT · PERSONAL_ACTION · CURRENT · https://www.assemblee-nationale.fr/dyn/17/amendements/1907/AN/303.pdf · n° 303 (Rect), exposé sommaire
  [Citation] « vise à supprimer les réductions de cotisations patronales sur les salaires dépassant 2,2 SMIC »
- **delphine-batho-economie-001** · `economie-controle-rachats-etrangers` · QUALIFIED_SUPPORT · PERSONAL_ACTION · CURRENT · https://www.assemblee-nationale.fr/dyn/17/amendements/3389/AN/38.pdf · n° 38 à l'article premier, exposé sommaire
  [Citation] « Cet amendement propose un critère que le ministre chargé de l'économie devra prendre en compte lorsqu'il examine un investissement étranger dans un transporteur aérien titulaire d'une licence française. »
- **delphine-batho-environnement-001** · `environnement-calendrier-logements-mal-isoles` · EXPLICIT_SUPPORT · PERSONAL_ACTION · DATED · https://www.assemblee-nationale.fr/dyn/17/amendements/0278/AN/3.pdf · n° 3 (article unique), exposé sommaire
  [Citation] « Le maintien des échéance et de la trajectoire en matière de rénovation énergétique des logement est une nécessité pour réduire les émissions de gaz à effet de serre »
- **delphine-batho-energie-001** · `energie-supprimer-aides-solaire-eolien` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · DATED · https://questions.assemblee-nationale.fr/dyn/17/questions/QANR5L17QE4417.pdf · question écrite n° 4417 (texte de la question)
  [Citation] « elle lui demande s'il entend reconsidérer ce projet et maintenir un soutien efficace aux petites installations photovoltaïques »
- **delphine-batho-societe-001** · `societe-aide-active-a-mourir` · QUALIFIED_SUPPORT · PERSONAL_ACTION · CURRENT · https://questions.assemblee-nationale.fr/dyn/17/scrutins/8280#liste-des-votes · liste nominative des votes, groupe Écologiste et Social
  [Citation] « Écologiste et Social (38 membres) Pour : 33 M. Pouria Amirshahi Mme Christine Arrighi Mme Clémentine Autain Mme Léa Balage El Mariky Mme Delphine Batho »
- **delphine-batho-societe-002** · `societe-aide-active-a-mourir` · QUALIFIED_SUPPORT · PERSONAL_ACTION · DATED · https://questions.assemblee-nationale.fr/dyn/17/scrutins/2107#liste-des-votes · liste nominative des votes, groupe Écologiste et Social
  [Citation] « Écologiste et Social (38 membres) Pour : 33 M. Pouria Amirshahi Mme Christine Arrighi Mme Clémentine Autain Mme Léa Balage El Mariky Mme Delphine Batho »
- **delphine-batho-travail-002** · `travail-retraite-au-dela-64-ans` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · DATED · https://questions.assemblee-nationale.fr/dyn/17/scrutins/468#liste-des-votes · liste nominative des votes, groupe Écologiste et Social
  [Citation] « Contre : 33 M. Pouria Amirshahi Mme Clémentine Autain Mme Léa Balage El Mariky Mme Delphine Batho »
- **delphine-batho-defense-001** · `defense-reduire-budget-armees` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · CURRENT · https://questions.assemblee-nationale.fr/dyn/17/scrutins/7905#liste-des-votes · liste nominative des votes, groupe Écologiste et Social
  [Citation] « Écologiste et Social (38 membres) Pour : 1 Mme Delphine Batho »
- **delphine-batho-defense-002** · `defense-reduire-budget-armees` · QUALIFIED_OPPOSITION · PERSONAL_DIRECT · CURRENT · https://reporterre.net/Delphine-Batho-Je-ne-multiplie-pas-les-candidatures-a-gauche-je-suis-la-seule-candidate-de-l-ecologie · réponse sur la défense, la sécurité, la justice, l'immigration
  [Citation] « J'assume l'effort de défense. Je suis la seule écologiste à avoir voté la révision de la loi de programmation militaire, ainsi que la loi sur le narcotrafic. »
- **delphine-batho-energie-002** · `energie-reduire-part-nucleaire` · EXPLICIT_SUPPORT · PERSONAL_DIRECT · DATED · https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif · réponse « Comment sortir du nucléaire ? »
  [Citation] « la troisième est la réduction de la part du nucléaire et la diversification des moyens de production énergétique. »
- **delphine-batho-energie-003** · `energie-nouveaux-reacteurs-au-dela-epr2` · EXPLICIT_OPPOSITION · PERSONAL_DIRECT · DATED · https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif · réponse « Comment sortir du nucléaire ? »
  [Citation] « D'abord en mettant un coup d'arrêt au projet de construction d'un nouveau parc nucléaire de six EPR en France. »
- **delphine-batho-fiscalite-002** · `fiscalite-impot-fortune-retabli` · EXPLICIT_SUPPORT · PERSONAL_DIRECT · DATED · https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif · réponse sur la justice redistributive
  [Citation] « Je suis aussi pour un rétablissement d'un impôt de solidarité sur la fortune au bénéfice de l'écologie. »
- **delphine-batho-environnement-002** · `environnement-taxe-carbone-importations` · EXPLICIT_SUPPORT · PERSONAL_DIRECT · DATED · https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif · réponse sur la justice redistributive (taxe carbone)
  [Citation] « Par contre, je suis pour une taxe carbone aux frontières, pour entraver l'importation de produits issus d'industries délocalisées. »
- **delphine-batho-immigration-001** · `immigration-regularisation-metiers-tension` · QUALIFIED_SUPPORT · PERSONAL_DIRECT · DATED · https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif · réponse « Comment accueillir les personnes migrantes ? »
  [Citation] « Des consignes très dures sont données aux préfectures de n'accepter de régularisations qu'au compte-goutte, y compris au titre de la vie familiale ou du travail. »
- **delphine-batho-energie-004** · `energie-nouveaux-reacteurs-au-dela-epr2` · QUALIFIED_OPPOSITION · PERSONAL_DIRECT · DATED · https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf · réponse sur l'EPR de Flamanville
  [Citation] « Surtout, on ne refait pas la même erreur, à savoir annoncer la construction de nouveaux réacteurs nucléaires pour des raisons politiques, alors que leur design n'est pas encore terminé, »
- **delphine-batho-economie-002** · `economie-prix-energie-reglementes` · QUALIFIED_SUPPORT · PERSONAL_DIRECT · DATED · https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf · réponse sur les énergies renouvelables (début)
  [Citation] « je suis favorable à la proposition de loi, en cours de discussion dans l'hémicycle, sur la nationalisation d'EDF ainsi qu'au rétablissement des tarifs réglementés pour les entreprises et les collectivités territoriales. »
- **delphine-batho-economie-003** · `economie-participations-etat-industrie` · QUALIFIED_SUPPORT · PERSONAL_DIRECT · DATED · https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf · réponse sur l'Arenh
  [Citation] « L'Arenh fait partie des sujets qui me confirment qu'il faut sortir EDF du statut de société anonyme et organiser sa reprise en main par la nation. »
- **delphine-batho-international-001** · `international-sortir-marche-europeen-electricite` · AMBIGUOUS · PERSONAL_DIRECT · DATED · https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf · déclaration liminaire
  [Citation] « force est de constater que près d'un an après le déclenchement de la guerre en Ukraine, elle n'a toujours pas suspendu les règles du marché européen de l'électricité. »
- **delphine-batho-institutions-001** · `institutions-autonomie-fiscale-collectivites` · QUALIFIED_SUPPORT · PERSONAL_DOCUMENT · CURRENT · https://delphinebatho.fr/priorites/la-republique-terrestre/#premieres-propositions · proposition 01 « Libérer la capacité d'agir des territoires »
  [Citation] « Les territoires auront les moyens d'agir par des ressources autonomes. »
- **delphine-batho-sante-001** · `sante-centres-sante-publics` · QUALIFIED_SUPPORT · PERSONAL_DOCUMENT · CURRENT · https://delphinebatho.fr/priorites/la-pleine-sante/#premieres-propositions · proposition 04 « Mettre fin aux déserts médicaux »
  [Citation] « Une proposition de loi détaillée est prête, pour réguler l'installation des médecins et créer des centres de santé, soutenue par 86 % de la population. »
- **delphine-batho-environnement-003** · `environnement-supprimer-zfe` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · HISTORICAL · https://www.assemblee-nationale.fr/dyn/16/amendements/0257/CION-DVP/CD2.pdf · n° CD2 (article 2), exposé sommaire
  [Citation] « Il va de pair avec l'instauration des ZFE-m et constitue une contrepartie juste aux restrictions de circulation dans ces agglomérations. »

### Second passage (13 preuves)
- **delphine-batho-international-002** · `international-utiliser-avoirs-russes-geles` · EXPLICIT_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +2 · https://www.assemblee-nationale.fr/dyn/16/textes/l16b2225_proposition-resolution.pdf · article unique, alinéa 5
  [Citation] « Appelle à l'utilisation dès à présent des actifs russes gelés et immobilisés pour soutenir l'effort de guerre ainsi que la reconstruction en Ukraine »
- **delphine-batho-defense-003** · `defense-armes-ukraine` · QUALIFIED_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +1 · https://www.assemblee-nationale.fr/dyn/16/textes/l16b2225_proposition-resolution.pdf · article unique, alinéa 3
  [Citation] « Appelle la France et l'Union européenne et la communauté internationale à ne pas faiblir dans leur soutien humanitaire, diplomatique, financier et militaire à l'Ukraine et à son peuple, et au contraire à renforcer ce soutien de manière durable, aussi longtemps qu'il le faudra »
- **delphine-batho-defense-004** · `defense-armes-ukraine` · QUALIFIED_SUPPORT · PERSONAL_ACTION · DATED · valeur suggérée +1 · https://questions.assemblee-nationale.fr/dyn/17/scrutins/988#liste-des-votes · liste nominative des votes, groupe Écologiste et Social (Pour)
  [Citation] « Écologiste et Social (38 membres) Pour : 34 M. Pouria Amirshahi Mme Christine Arrighi Mme Clémentine Autain Mme Léa Balage El Mariky Mme Delphine Batho »
- **delphine-batho-securite-001** · `securite-reconnaissance-faciale-police` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · HISTORICAL · valeur suggérée -1 · https://www.assemblee-nationale.fr/dyn/15/amendements/3527/AN/943.pdf · n° 943 (article 22), exposé sommaire
  [Citation] « Le présent amendement vise à interdire l'usage de la reconnaissance faciale par drones pour identifier les individus sans le consentement préalable et éclairé des intéressés. »
- **delphine-batho-securite-002** · `securite-recepisse-controles-identite` · EXPLICIT_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +2 · https://www.assemblee-nationale.fr/dyn/16/amendements/0436/AN/812.pdf · n° 812 (article 1er, rapport annexé), exposé sommaire
  [Citation] « souhaitent instaurer un dispositif de récépissé d'identité afin de lutter contre les contrôles discriminatoires et restaurer la relation entre la police et les citoyens »
- **delphine-batho-education-001** · `education-universite-sans-selection` · EXPLICIT_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +2 · https://www.assemblee-nationale.fr/dyn/15/amendements/0446/AN/109.pdf · n° 109 (article 1er), exposé sommaire
  [Citation] « Par cet amendement, nous souhaitons rappeler notre attachement au principe de non sélection à l'Université. »
- **delphine-batho-international-003** · `international-aide-developpement-0-7` · EXPLICIT_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +2 · https://www.assemblee-nationale.fr/dyn/15/amendements/3699/CION_AFETR/AE508.pdf · n° AE508 (article 1er), exposé sommaire
  [Citation] « Cet amendement vise à inscrire l'objectif d'une aide publique au développement (APD) représentant 0,7 % du revenu national brut (RNB), à atteindre au plus tard d'ici 2025. »
- **delphine-batho-fiscalite-003** · `fiscalite-supprimer-impots-production` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · HISTORICAL · valeur suggérée -1 · https://www.assemblee-nationale.fr/dyn/15/amendements/3360A/AN/2066.pdf · n° I-2066 (article 3), exposé sommaire
  [Citation] « Cet amendement vise à exclure les grandes entreprises du dispositif de baisse de la cotisation sur la valeur ajoutée des entreprises (CVAE) prévue dans le plan de relance. »
- **delphine-batho-energie-005** · `energie-accelerer-eolien-terrestre` · QUALIFIED_OPPOSITION · PERSONAL_DOCUMENT · CURRENT · valeur suggérée -1 à 0 · https://delphinebatho.fr/delphine-batho-en-actes/ · liste « Mes actes comme Députée des Deux-Sèvres », item sur la saturation éolienne
  [Citation] « Loi permettant à l'État de refuser un projet éolien en raison de l'effet de saturation dans le paysage. »
- **delphine-batho-energie-006** · `energie-accelerer-eolien-terrestre` · QUALIFIED_SUPPORT · PERSONAL_ACTION · HISTORICAL · valeur suggérée +1 · https://www.assemblee-nationale.fr/dyn/16/amendements/0443/CION-DVP/CD930.pdf · n° CD930 (article 1er CA), exposé sommaire
  [Citation] « cette mesure expose la quasi-intégralité du gisement éolien national à l'avis conforme des ABF et risque de paralyser tout développement de l'éolien terrestre »
- **delphine-batho-energie-007** · `energie-accelerer-eolien-terrestre` · QUALIFIED_OPPOSITION · PERSONAL_ACTION · HISTORICAL · valeur suggérée -1 à 0 · https://www.assemblee-nationale.fr/dyn/16/amendements/0443/CION-DVP/CD597.pdf · n° CD597 (après l'article 1er CA), exposé sommaire
  [Citation] « Il convient d'encourager dans ces territoires la diversification des sources de production renouvelables et d'inscrire dans la loi la notion de saturation visuelle pour préserver les paysages. »
- **delphine-batho-economie-004** · `economie-reduire-nombre-fonctionnaires` · QUALIFIED_OPPOSITION · PERSONAL_DIRECT · HISTORICAL · valeur suggérée -1 · https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf · réponse sur la DGEC (sous-dimensionnement, RGPP et MAP)
  [Citation] « On ne peut pas avoir un État fort, stratège et agile en supprimant un poste de fonctionnaire partant à la retraite sur deux. »
- **delphine-batho-transport-001** · `transport-autoroutes-concedees-v2` · QUALIFIED_OPPOSITION · PERSONAL_DIRECT · HISTORICAL · valeur suggérée -1 · https://www.lyoncapitale.fr/?p=93253 · 2e paragraphe de l'article
  [Citation] « Voyez ce qui s'est passé avec les autoroutes... Par pitié, ne faisons pas pareil avec l'hydro-électrique. »

- **delphine-batho-justice-001** · `justice-peines-minimales-recidive` · QUALIFIED_OPPOSITION · PERSONAL_ACTION (cosignature d'une saisine collective) · HISTORICAL (2007) · valeur suggérée -1 (faible poids) · VERIFIED_QUOTE, qualité A · https://www.conseil-constitutionnel.fr/decision/2007/2007554DC.htm · considérant 1
  [Citation] « qu'ils contestent notamment la conformité à la Constitution de ses dispositions relatives aux peines minimales en cas de récidive » (texte du Conseil, qui énumère « Mme Delphine BATHO » parmi les 60 députés saisissants du 31 juillet 2007). Le texte de la saisine n'a pas pu être récupéré : grief connu par le résumé du Conseil.
- **delphine-batho-securite-003** · `securite-hausse-effectifs-police` · QUALIFIED_SUPPORT · PERSONAL_DIRECT · HISTORICAL (mars 2011, opposition) · valeur suggérée +1 (prudente) · VERIFIED_QUOTE, qualité A · https://questions.assemblee-nationale.fr/dyn/13/questions/QANR5L13QG3077.pdf · question au Gouvernement n° 3077 (LOPPSI 2), JO du 16 mars 2011
  [Citation] « Je rappelle que vous avez supprimé 9 564 postes de policiers et gendarmes en trois ans » (elle réclame aussi « les moyens qu'elles vous réclament » ; aucune cible chiffrée). Contexte : QAG n° 3462 (JO du 14 juillet 2011) sur le recul des effectifs de policiers.

[Interprétation] Valeurs suggérées au sens de l'énoncé, à valider par un humain ; aucune position n'est écrite. Les cosignatures d'amendements sont des PERSONAL_ACTION avec portée décrite (actionScope) ; aucun argumentaire n'est déduit d'une cosignature ou d'un vote. Les amendements sur l'éolien du 17 novembre 2022 (energie-006 et energie-007) sont compatibles (accélérer par la planification, limiter la saturation visuelle) ; l'item « en actes » (energie-005) confirme en 2026 que Mme Batho revendique l'amendement de saturation visuelle.

## 5. Sources ayant corroboré des éléments existants
Aucun.

## 6. Corrections effectuées
Aucun.

## 7. Doublons évités
Aucun doublon : aucune position relue ni preuve existante ne porte sur ces questions (dernier passage compris).

## 8. Éléments non vérifiés ou non résolus
- [Fait vérifié] Textes votés non relus (scrutins 7905, 2107, 8280, 468) : seuls les intitulés et les listes nominatives sont établis ; qualifications donc « qualifiées ».
- Scrutin 1243 (nucléaire, « contre ») et 988 (résolution Ukraine, « pour ») : non utilisés (le contenu des textes n'a pas été relu ; ne pas déduire d'un vote seul).
- [Interprétation] Localisation de l'audition de 2023 par passage, pas par page de PDF.
- Piste non exploitée : loi permettant de refuser un projet éolien pour saturation (« en actes ») pour `energie-accelerer-eolien-terrestre`.

- [Hypothèse] Les 46 lacunes NOT_FOUND reposent sur au moins 2 requêtes externes par question (moteur de recherche généraliste, peu fiable pour les signatures d'amendements) plus l'exploration complète du site et des sources en cache : un chercheur disposant de la recherche d'amendements par auteur de l'Assemblée nationale pourrait en lever une partie.
- delphine-batho-transport-001 : citation d'une émission de Sud Radio (2014) lue dans l'article de Lyon Capitale, enregistrement non écouté ; déduction (opposition) tirée d'une allusion : faible.
- delphine-batho-energie-005/007 : texte final de la loi d'accélération des énergies renouvelables non relu (suite donnée à l'article de saturation).
- Scrutins n° 695, 708 (PPL Mayotte) et 805 (PPL Attal) : vote de Mme Batho non établi (liste nominative non exploitable dans le texte récupéré) ; scrutin n° 4438 : nom absent de la liste.

- Dernier passage : scrutin n° 582 (PPL absentéisme scolaire, 29 juin 2010) : Mme Batho figure parmi les votants « contre » dans la liste nominative, mais le texte de la loi n'a pas été relu et ne vise pas les mineurs délinquants : non retenu (justice-sanction-financiere-parents, NO_PERSONAL_POSITION).
- Dernier passage : vote de Mme Batho sur la loi de 2014 sur l'individualisation des peines (peines planchers, contrainte pénale) non recherché (budget web épuisé, pages de scrutins de la 14e législature introuvables en accès direct) ; il pourrait documenter justice-peines-minimales-recidive, justice-courtes-peines-alternatives et justice-supprimer-reductions-automatiques.
- delphine-batho-justice-001 : saisine elle-même non lue ; abrogation des peines planchers en 2014 connue par une synthèse de recherche, non relue.

## 9. Changements de statut de candidature identifiés
Aucun.

## 10. Contradictions et évolutions de position
Aucune contradiction relevée. [Fait vérifié] Désaccord avec son groupe documenté : vote « pour » la LPM (scrutin n° 7905), seule du groupe, déclarée dans ses propos de 2026 (« Je suis la seule écologiste à avoir voté la révision de la loi de programmation militaire »). Aucune position relue existante sur ces questions : aucun signalement requis.

## 11. Lacunes documentaires restantes
[Fait vérifié] 46 lacunes `NOT_FOUND` (une par question, `personality: delphine-batho` et `question`) : immigration-supprimer-droit-du-sol, immigration-regroupement-familial-ressources, immigration-ame-soins-urgents, immigration-asile-examen-hors-europe-v2, immigration-condamnes-perte-titre-sejour, immigration-prestations-duree-residence, immigration-amende-sejour-irregulier, immigration-titre-sejour-longue-duree, immigration-visas-professions-qualifiees-v2, immigration-voies-legales-travail-ue, immigration-vote-local-etrangers-v2, immigration-denoncer-accord-franco-algerien-1968, immigration-francais-prioritaires-logement-social, economie-supprimer-agences-etat, economie-nationaliser-arcelormittal, economie-privatiser-audiovisuel-public, international-quitter-commandement-otan, international-reconnaissance-etat-palestine, justice-arret-construction-prisons, justice-comparution-immediate-mineurs, justice-majorite-penale-16-ans, fiscalite-reduire-droits-succession, fiscalite-baisse-prelevements-obligatoires, fiscalite-baisse-impot-societes, energie-petits-reacteurs-modulaires, societe-signes-religieux-universite, societe-interdire-voile-mineures-espace-public, travail-retraite-capitalisation, travail-smic-au-dela-inflation, travail-duree-travail-accord-entreprise, defense-renoncer-modernisation-dissuasion, defense-dissuasion-protection-europe-v2, democratie-referendum-exceptionnel, democratie-referendum-initiative-citoyenne, democratie-champ-referendum-inchange, democratie-referendum-politique-immigration, education-postes-baisse-demographique, securite-pouvoirs-polices-municipales, institutions-proportionnelle-legislatives, institutions-supprimer-senat, numerique-logiciels-libres-administration, numerique-taxe-plateformes, sante-hausse-franchises-medicales, sante-production-publique-medicaments, transport-concurrence-ferroviaire, agriculture-prix-plancher-agricoles.

[Fait vérifié] Dernier passage : les 14 paires suivantes sont traitées (2 preuves : justice-peines-minimales-recidive, securite-hausse-effectifs-police ; 12 lacunes : 11 `NOT_FOUND` et 1 `NO_PERSONAL_POSITION` pour justice-sanction-financiere-parents), avec au moins 3 requêtes ciblées dans au moins 2 catégories dont le web externe. Anciennement non traitées : economie-baisse-depense-publique, economie-alleger-regles-entreprises, international-primaute-loi-nationale-v2, international-renegocier-traites-competences, justice-courtes-peines-alternatives, justice-supprimer-reductions-automatiques, justice-peines-minimales-recidive, justice-sanction-financiere-parents, societe-uniforme-ecole-publique, societe-signes-religieux-competitions-sportives, education-salaires-enseignants-15-pourcent, education-groupes-de-niveau-college, securite-hausse-effectifs-police, numerique-donnees-sante-hebergeurs-europeens.

Pistes ouvertes au dernier passage : questions de Mme Batho en 2010-2011 sur les effectifs de police et de gendarmerie (retenue : QAG n° 3077) ; amendement n° 154 (pacte ferroviaire 2018, Bouillon et députés socialistes dont Mme Batho) cité par une synthèse de recherche, non retrouvé (transport-concurrence-ferroviaire, classé NOT_FOUND).

Aucune paire du périmètre n'est plus sans preuve ni lacune. Les lacunes les plus susceptibles d'être levées : justice (vote 2014 sur l'individualisation des peines), securite-hausse-effectifs-police.

## 12. Fichiers créés ou modifiés
- data/recherche/preuves/delphine-batho.yaml (22 preuves ajoutées au premier passage, 13 au second, 2 au dernier)
- data/recherche/journaux/2026-12-05-coeur-delphine-batho-lot-1.yaml et .md
- data/corpus/sources/delphine-batho.yaml (dernier passage : 3 sources ajoutées, décision n° 2007-554 DC, QAG n° 3077 et n° 3462 ; source CD2 ajoutée par `data:source fetch` ; 11 sources ajoutées au second passage : résolution n° 2225, texte adopté n° 70, amendements n° 943, AE508, 440, I-2066, CD930, CD597, 109, 812, article Lyon Capitale ; les 20 autres entrées sont du premier chercheur)

## 13. Arbitrages nécessitant une intervention humaine
Aucun signalement créé. Points de qualification à arbitrer par l'orchestrateur : cosignatures de groupe (valeur pleine selon la décision du propriétaire) ; AMBIGUOUS sur `international-sortir-marche-europeen-electricite` (suspension européenne, non sortie) ; ZFE (amendement CD2 ancien et partiel).

Second passage : aucun signalement (aucune position publiée de Mme Batho sur les 70 paires). À arbitrer : energie-accelerer-eolien-terrestre (trois preuves compatibles mais de sens différents, +1 / -1 à 0 / -1 à 0) ; defense-armes-ukraine (+1 par cosignature de 2024 et vote de mars 2025, soutien « militaire » sans armes précisées) ; transport-autoroutes-concedees-v2 (faible, 2014, allusion). Le rapport `banque-coeur` est signalé périmé par `pnpm data:validate` (violation CORE, hors de mes fichiers).

Dernier passage : aucun signalement (aucune position publiée de Mme Batho sur ces questions). À arbitrer : justice-peines-minimales-recidive (cosignature collective de 2007, valeur -1 très faible, possible lacune de fait) ; securite-hausse-effectifs-police (+1 prudent, 2011, sans cible chiffrée). Le rapport `banque-coeur` reste périmé (violation CORE réservée à l'orchestrateur).
