# Dossier : fiscalite-supprimer-impots-production

- **Énoncé** : « Les impôts de production payés par les entreprises doivent être supprimés. »
- **Recherche** : 2026-12-29
- **Explication** : [fiscalite-supprimer-impots-production.yaml](../../corpus/explications/fiscalite-supprimer-impots-production.yaml)
- **Déjà en vigueur ?** En partie seulement : la CVAE a été fortement réduite et doit disparaître en 2030 (taux maximal de 0,28 % en 2026 et 2027). Les autres impôts de production (taxe foncière, CFE, taxe sur les salaires, versement mobilité, C3S…) restent en vigueur.

## Documents

L'empreinte désigne le texte enregistré par `data:source fetch --explication`.

| Document | Éditeur | Date | Nature | Retenu | Empreinte |
|---|---|---|---|---|---|
| `insee-impots-categorie` : [3.217 Principaux impôts par catégorie (Les comptes de la Nation en 2025)](https://www.insee.fr/fr/statistiques/fichier/8988845/t_3217_fr.xlsx) | Insee | 2026-08-28 | texte officiel | non | `457dbd6117b8` |
| `eurostat-d29-2025` : [Main national accounts tax aggregates (gov_10a_taxag), D29, 2025](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/gov_10a_taxag?format=JSON&lang=en&unit=PC_GDP&sector=S13_S212&na_item=D29&geo=EU27_2020&geo=FR&geo=DE&geo=ES&geo=IT&geo=BE&geo=NL&geo=SE&time=2025) | Eurostat | 2026-11-05 | texte officiel | non | `11c213c6fae1` |
| `cae-focus-2020` : [Éclairages complémentaires sur les impôts sur la production (Focus n° 042)](https://cae-eco.fr/static/pdf/cae-focus042.pdf) | Conseil d'analyse économique | 2020-07 | institution | oui | `813e82fea87f` |
| `dgcl-cvae` : [CVAE - Cotisation sur la valeur ajoutée des entreprises](https://www.collectivites-locales.gouv.fr/cvae-cotisation-sur-la-valeur-ajoutee-des-entreprises) | Direction générale des collectivités locales | 2026-11 | texte officiel | oui | `f85263d57c86` |
| `bofip-cvae-taux` : [CVAE - Liquidation - Règles générales de détermination du taux d'imposition et du dégrèvement de CVAE](https://bofip.impots.gouv.fr/bofip/839-PGP.html/identifiant=BOI-CVAE-LIQ-10-20251119) | Direction générale des finances publiques (BOFiP) | 2025-11-19 | texte officiel | non | `c986dacc7341` |
| `senat-prelevements-entreprises` : [Rapport d'information n° 942 (2025-2026) sur le poids des prélèvements obligatoires en France](https://www.senat.fr/rap/r25-942/r25-9421.pdf) | Sénat | 2026-09-02 | institution | oui | `16fce083fab9` |
| `medef-strategie-depense` : [Stratégie pluriannuelle de redressement des comptes publics par la dépense](https://www.medef.com/uploads/media/node/0020/08/17547-medef-strategie-de-redressement-des-finances-publiques-par-la-depense.pdf) | Medef | 2026-06-29 | défenseurs | oui | `4fea92ed64d5` |
| `meti-budget-2027` : [Budget 2027 : c'est le « travailler et produire en France » qu'on sacrifie !](http://m-eti.fr/wp-content/uploads/2026/10/CP-METI_Conjoncture-ETI-vs.-Budget-2027_V30102026.pdf) | METI (entreprises de taille intermédiaire) | 2026-10-30 | défenseurs | oui | `ec2e0ffc5cb5` |
| `cgt-memo-cvae` : [Mémo éco - Suppression de la CVAE : une énième aide publique aux entreprises sans contrepartie](https://analyses-propositions.cgt.fr/memo-eco-suppression-de-la-cvae-une-enieme-aide-publique-aux-entreprises-sans-contrepartie) | CGT | 2022-10-27 | défenseurs | oui | `8624abeeaa8d` |
| `amf-resolution-107` : [La Résolution générale du 107e Congrès de l'AMF](https://www.amf.asso.fr/documents-resolution-du-107e-congres-amf/42884) | Association des maires de France | 2025-11 | défenseurs | oui | `b4c1fe98d956` |
| `solidaires-budget-2026` : [Budget 2026 : Pas d'économies sur nos vies !](https://www.solidaires.org/app/uploads/media/documents/20250715_CP_Budget_2026_ext.pdf) | Union syndicale Solidaires | 2025-07-15 | défenseurs | oui | `afe7c88c5d86` |
| `dgfip-stat-47` : [Les impôts de production en 2024 (DGFiP Statistiques n° 47)](https://www.impots.gouv.fr/sites/default/files/media/9_statistiques/0_etudes_et_stats/0_publications/dgfip_statistiques/2026/num47_05/dgfip_stat47_2026.pdf) | Direction générale des finances publiques | 2026-05 | texte officiel | oui | `2bf53cf6ce71` |

## Situation actuelle

- Impôts sur les salaires et la main-d'œuvre (taxe sur les salaires, versement mobilité, forfait social, formation…) : 60,1 milliards d'euros en 2025. (`insee-impots-categorie`)
  > Impôts sur les salaires et la main d'œuvre (D291) | 14,4 | 15,1 | 16,1 | 15,6 | 16,1 | 16,4 | 16,7 | 18,1 | 18,8 | 20,2 | 21,8 | 22,5 | 24,3 | 26,0 | 27,3 | 28,7 | 29,7 | 31,7 | 35,3 | 36,3 | 36,6 | 36,8 | 37,9 | 38,4 | 46,2 | 45,3 | 47,4 | 52,1 | 55,1 | 58,1 | 60,1
- Impôts divers sur la production (taxe foncière, CFE, CVAE, C3S…) : 72,7 milliards d'euros en 2025. Avec les 60,1 précédents, le total est d'environ 132,8 milliards. (`insee-impots-categorie`)
  > Impôts divers sur la production (D292) | 35,8 | 38,9 | 39,8 | 42,5 | 43,6 | 44,4 | 45,1 | 45,7 | 46,9 | 49,8 | 52,4 | 54,0 | 57,0 | 57,7 | 60,7 | 53,7 | 58 | 60,1 | 61,2 | 62,7 | 64,5 | 66,0 | 67,6 | 70,6 | 73,2 | 74,4 | 64,4 | 75,4 | 76,9 | 71,8 | 72,7
  >
  > Note : Première année de la série : 1995. Le total de 132,8 est une addition, non écrite dans le document.
- Taxe foncière : 44,2 milliards d'euros en 2025, dont 27,0 payés par les ménages. (`insee-impots-categorie`)
  > dont taxe foncière payée par les ménages (*) | 6,7 | 7,2 | 7,5 | 7,9 | 8,2 | 8,5 | 8,7 | 9,1 | 9,5 | 9,9 | 10,8 | 11,5 | 12,0 | 12,5 | 13,6 | 14,4 | 15,1 | 15,9 | 16,5 | 17,0 | 17,6 | 18,5 | 18,9 | 19,5 | 20,5 | 20,9 | 21,4 | 22,6 | 25,0 | 26,2 | 27,0
- Taxe foncière hors ménages : 17,2 milliards d'euros. (`insee-impots-categorie`)
  > dont taxe foncière hors ménages | 5,4 | 5,8 | 6,1 | 6,4 | 6,6 | 6,8 | 6,9 | 7,3 | 7,6 | 8,1 | 8,7 | 9,2 | 9,6 | 10,0 | 11,0 | 11,6 | 12,2 | 12,7 | 13,2 | 13,6 | 14,0 | 14,7 | 15,1 | 15,5 | 15,2 | 15,5 | 14,0 | 14,7 | 16,1 | 16,7 | 17,2
- Taxe sur les salaires : 17,6 milliards d'euros. (`insee-impots-categorie`)
  > Taxe sur les salaires | 6,8 | 6,7 | 7,0 | 7,1 | 7,3 | 7,6 | 8,0 | 8,3 | 8,5 | 9,0 | 9,2 | 9,8 | 10,4 | 11,3 | 11,2 | 11,4 | 11,7 | 12,1 | 13,1 | 13,1 | 13,2 | 13,5 | 13,9 | 13,9 | 14,1 | 14,5 | 15,2 | 16,0 | 16,7 | 17,3 | 17,6
- Versement mobilité (transports) : 12,8 milliards d'euros. (`insee-impots-categorie`)
  > Versement mobilité | 2,5 | 2,8 | 2,9 | 2,9 | 3,6 | 3,8 | 3,9 | 4,3 | 4,6 | 5,0 | 5,1 | 5,5 | 5,7 | 6,0 | 6,1 | 6,3 | 6,6 | 7,0 | 7,3 | 7,7 | 7,8 | 8,2 | 8,7 | 8,9 | 9,3 | 9,0 | 9,6 | 10,6 | 11,4 | 12,2 | 12,8
- Cotisation foncière des entreprises (CFE) : 8,1 milliards d'euros. (`insee-impots-categorie`)
  > Cotisation foncière des entreprises | 4,9 | 5,2 | 5,5 | 5,9 | 6,2 | 6,4 | 6,5 | 6,7 | 6,8 | 7,1 | 7,1 | 6,0 | 6,5 | 7,1 | 7,7 | 8,1
- Contribution sociale de solidarité des sociétés (C3S), sur le chiffre d'affaires : 5,3 milliards d'euros. (`insee-impots-categorie`)
  > Contribution sociale de solidarité des sociétés | 1,8 | 2,3 | 2,4 | 2,5 | 2,6 | 2,8 | 3,1 | 3,2 | 3,3 | 3,3 | 4,3 | 4,3 | 4,9 | 5,2 | 5,5 | 5,1 | 5,3 | 5,6 | 5,7 | 5,5 | 4,4 | 3,6 | 3,6 | 3,8 | 3,9 | 4,1 | 3,7 | 4,3 | 4,8 | 5,2 | 5,3
- CVAE : 3,7 milliards d'euros en 2025, contre 15,2 à son maximum dans la série. (`insee-impots-categorie`)
  > Cotisation sur la valeur ajoutée des entreprises | 10,3 | 11,7 | 12,6 | 12,2 | 12,8 | 13,0 | 13,5 | 13,5 | 14,2 | 15,2 | 15,0 | 7,5 | 9,0 | 5,2 | 3,9 | 3,7
- Impôts de production (D29) en 2025 : 4,4 % du PIB en France, 2,3 % en moyenne dans l'UE (Belgique 2,1 ; Allemagne 0,9 ; Espagne 1,5 ; Italie 2,8 ; Pays-Bas 1,1 ; Suède 10,1). (`eurostat-d29-2025`)
  > "value":{"1":2.1,"2":0.9,"3":1.5,"0":2.3,"4":4.4,"5":2.8,"6":1.1,"7":10.1}
  >
  > Note : Index des pays dans le fichier : 0 UE27, 1 BE, 2 DE, 3 ES, 4 FR, 5 IT, 6 NL, 7 SE.
- Qui reçoit (données 2018, impôts payés par les entreprises) : les collectivités locales environ deux tiers, la Sécurité sociale 25 %, l'État et l'UE 12 %. (`cae-focus-2020`, p. 7)
  > le secteur le plus gros bénéficiaire de ces impôts payés par les entreprises est celui des administrations locales
  >
  > Note : Même page : taxe foncière, CFE, CVAE, IFER et versement transport aux collectivités ; C3S, taxe sur les salaires et forfait social à la Sécurité sociale. La situation de la CVAE a changé depuis.
- Périmètre « payés par les entreprises » : 77 milliards d'euros en 2018. (`cae-focus-2020`)
  > Au total, ces impôts ont représenté 77 milliards d'euros en 2018
- Depuis 2023, la CVAE va au budget de l'État ; communes, intercommunalités et départements reçoivent à la place une part de TVA. (`dgcl-cvae`)
  > Depuis le 1er janvier 2023, le produit de la CVAE est perçu au profit du budget général de l'État.
- Suppression définitive de la CVAE programmée au 1er janvier 2030. (`dgcl-cvae`)
  > La CVAE sera définitivement supprimée au 1er janvier 2030 (loi n° 2025-127 du 14 février 2025 de finances pour 2025, art. 62).
- Taux maximal de CVAE : 0,28 % en 2026 et 2027, 0,19 % en 2028, 0,09 % en 2029. (`bofip-cvae-taux`)
  > Le taux maximal est ainsi ramené pour 2026 et 2027 à 0,28 %, puis ce taux est abaissé à 0,19 % en 2028 et à 0,09 % en 2029.
- La suppression de la C3S, commencée, a été suspendue en 2017. (`senat-prelevements-entreprises`)
  > La suppression de la contribution sociale de solidarité des sociétés (C3S) a été suspendue en 2017.

## Avis « pas d'accord »

But relevé : Garder des ressources pour les collectivités et les services publics, garder un lien entre les entreprises et leur territoire, et éviter un allègement sans contrepartie.

- `amf-resolution-107`, Association des maires de France, résolution de son congrès
  > En faisant disparaître la taxe d'habitation puis la CVAE, l'Etat brise le lien fiscal qui unit les citoyens et les entreprises à leurs territoires
- `cgt-memo-cvae`, CGT, confédération syndicale, sur la suppression de la CVAE (2022)
  > Cette nouvelle aide aux entreprises vient en outre alourdir un fardeau déjà colossal pour les finances publiques, et notamment les finances publiques locales, premières bénéficiaires de la CVAE.
- `solidaires-budget-2026`, Union syndicale Solidaires
  > revenir sur la baisse des impôts de production et de la cotisation sur la valeur ajoutée des entreprises (20 milliards d'euros de recettes estimées)

## Avis « d'accord »

But relevé : Cesser de taxer les entreprises indépendamment de leurs bénéfices, pour soutenir la compétitivité, l'investissement et l'industrie.

- `medef-strategie-depense`, Medef, organisation patronale, à propos de la CVAE
  > Cet impôt de production continue de pénaliser directement l'activité des entreprises, en étant assis sur leur chiffre d'affaires et non sur leur rentabilité.
- `meti-budget-2027`, METI, organisation des entreprises de taille intermédiaire
  > Les impôts de production pèsent 3,57 % du PIB en France contre 1,2 % pour la médiane européenne, la suppression de la CVAE est reportée à 2030
- `senat-prelevements-entreprises`, Rapport d'une mission d'information du Sénat (adopté par la mission)
  > Contrairement à l'impôt sur les sociétés, qui pèse sur les bénéfices, les impôts de production sont dus indépendamment du résultat de l'entreprise

## Faits admis par les deux camps

- La France a des impôts de production plus élevés que la plupart de ses voisins. (`eurostat-d29-2025`)
  > "value":{"1":2.1,"2":0.9,"3":1.5,"0":2.3,"4":4.4,"5":2.8,"6":1.1,"7":10.1}
- Comparer les pays demande de la prudence : certains financent leur protection sociale par cette catégorie (Suède). (`senat-prelevements-entreprises`)
  > Or, ceci est lié principalement à son modèle de financement des prestations sociales, qui sont comptabilisées dans cette catégorie statistique et viennent réduire la lisibilité de la comparaison.

## Ce que l'énoncé laisse ouvert

- Quels impôts sont supprimés : la liste va de la CVAE à la taxe foncière, la taxe sur les salaires ou le versement mobilité.
- Le calendrier.
- La compensation des recettes perdues par les collectivités et la Sécurité sociale.
- Le sort de la part payée par les ménages (taxe foncière), qui n'est pas « payée par les entreprises ».

## Choix de présentation

**Une ou deux phrases, sans image.** Un montant et une disparition déjà prévue tiennent en deux phrases.

- **Période** : 2024, dernière année publiée. La répartition par bénéficiaire date de 2018 : aucune plus récente n'a été trouvée, donc elle porte son année et reste sous « Voir les sources ».

## Doutes de la recherche

- Fichier Insee xlsx converti par script (une décimale) et enregistré avec --from-file.
- Répartition des bénéficiaires : la plus récente trouvée date de 2018 (CAE, 2020).
- Deux périmètres : D29 total (Insee, Eurostat) inclut la taxe foncière des ménages et des impôts payés par des administrations ; le CAE retient les seules entreprises ; le METI annonce 3,57 % du PIB et une médiane de 1,2 % sans que son périmètre soit précisé. Ce chiffre de défenseur n'est pas à reprendre comme fait.
- Mémo CGT de 2022 (le plus précis trouvé) et communiqué Solidaires de 2025 ; page Attac non téléchargeable. Les avis contraires portent surtout sur la CVAE, pas sur la suppression de tous les impôts de production.
- Pages economie.gouv.fr sur la CVAE refusées (403), non utilisées.
- Décision du Conseil constitutionnel sur le budget 2027 non connue ; le projet initial ne montre pas de changement du calendrier CVAE (recherche rapide, non exhaustive).
