# Banque cœur 010, campagne lot 2 (2026-12-06)

Cible : Dominique de Villepin (100 paires ouvertes, aucune position), puis les candidats suivants les moins couverts : Arthaud (34 ouvertes), Asselineau (22), Glucksmann (53), Attal (44).

## Méthode

Même méthode que le lot 1 (data/relectures/2026-12-06-banque-coeur-lot-1.md).

- Recherche : `french-political-research-orchestrator`, qui a délégué à `french-political-source-researcher` 8 missions PERSONALITY limitées aux paires cœur ouvertes. Villepin a été découpé en 4 missions par groupes de thèmes : -a (international, défense, démocratie, institutions, énergie), -b (économie, fiscalité, travail, numérique), -c (immigration, justice, sécurité), -d (société, éducation, environnement, agriculture, santé, transport). Il y a eu une mission pour chacun des 4 autres candidats. Journaux : `2026-12-06-coeur-<id>-lot-2[-x]`.
  - Villepin -c a d'abord été jugée insuffisante par l'orchestrateur : 12 requêtes pour 25 questions. Elle a été complétée par 2 requêtes ciblées au moins par lacune (49 requêtes au total), sans changer ses issues.
  - La mission Attal, coupée par la limite d'usage, a été reprise et corrigée par l'orchestrateur.
- Transcription : même script que le lot 1, sans API ni `data:extract`. Il ne retient que les preuves des journaux du lot 2 qui remplissent toutes ces conditions : POSITION, EXPLICIT_* ou QUALIFIED_*, attribution personnelle, VERIFIED_QUOTE, question cœur sans position, citation retrouvée dans le cache. S'y ajoute une preuve antérieure jamais transcrite : `raphael-glucksmann-societe-001` (aide à mourir, Quotidien, 11 mars 2024, journal 2026-11-28 lot 5 de la spec 009). Résultat : 73 brouillons.
  - Écartées avant transcription (54) : 28 AMBIGUOUS, 17 NO_DIRECT_EVIDENCE, 3 CONDITIONAL_POSITION (dont Villepin, prix planchers agricoles), 4 positions de parti, 2 citations non vérifiées (dont Villepin, voile des mineures : TSA Algérie, enregistrement LCI non écouté).
  - Conflit (1) : Villepin × `agriculture-alleger-normes-agricoles`. Il s'oppose à la loi Duplomb (2025) mais veut « délester » les agriculteurs du fardeau administratif (2026). Les portées diffèrent et il n'y a pas de sens net : aucune position, la paire reste ouverte.
- Vérification indépendante : 5 sous-agents sonnet, qui ne voient pas la valeur proposée. Ils appliquent la même consigne qu'au lot 1 : citation retrouvée mot pour mot dans le cache, caractère personnel, valeur ou rejet, justification. Résultat : 45 concordantes, 12 divergentes sur l'intensité seulement (jamais sur le sens), 16 écartées.
  - Glucksmann : les extraits d'Acte un (travail collectif de Place publique, qu'il ne présente pas lui-même dans le texte) sont écartés comme documents de parti. Le programme européen 2024 de la liste qu'il conduisait est retenu.
  - Attal : trois textes adoptés (proposition de loi, CMP) sont écartés faute de signature ou de vote nominatif à son nom.
  - Arbitrage de l'agent sur les divergences, même règle qu'au lot 1 : valeur forte (±2) seulement si la source est explicite et couvre tout l'énoncé, sinon ±1. Les oppositions seulement déduites d'un engagement contraire sont ramenées à ±1 : référendum exceptionnel (Villepin, Attal), fonctionnaires, audiovisuel public (Villepin, Glucksmann), droit du sol, asile hors d'Europe, autoroutes, dissuasion (Attal). Valeurs ramenées à +1 pour des soutiens partiels : allègements de cotisations, capitalisation publique (Villepin). Récépissés de contrôle d'identité (Villepin) portés à +2 : la source est explicite.
  - Retirées par l'agent (2) :
    - Attal, renégociation des traités : formule tirée d'un résumé journalistique non daté, confiance faible.
    - Attal, taxe sur les bénéfices exceptionnels : propos de 2022 tenu comme ministre, position gouvernementale.
- Paires d'Arthaud (5) et d'Asselineau (4) restées ouvertes : leur seule preuve avait été écartée par la vérification du lot 1 et le lot 2 n'a rien trouvé de nouveau. L'agent principal les a closes par une lacune NO_PERSONAL_POSITION motivée, dans les journaux du lot 2.
  - Arthaud : Palestine, normes agricoles, titre de séjour de longue durée, visas des professions qualifiées, université sans sélection.
  - Asselineau : ISF, aide au développement à 0,7 %, dépense publique, effectifs de police (hausse du budget de la police sans engagement sur les effectifs).
- Validation : 55 positions, soit plus de 10, donc validation automatisée au nom d'adrien après la vérification (règle du 2026-11-26). Elle est enregistrée par `pnpm data:review … --by adrien`. `pnpm data:validate` : 0 violation ; `pnpm verify` vert.

## Résultat

| Candidat | Renseignées avant → après | Épuisées avant → après | Ouvertes avant → après |
|---|---|---|---|
| Dominique de Villepin | 0 → 38 | 0 → 51 | 100 → 11 |
| Nathalie Arthaud | 38 → 40 | 28 → 58 | 34 → 2 |
| François Asselineau | 47 → 50 | 31 → 50 | 22 → 0 |
| Raphaël Glucksmann | 44 → 51 | 3 → 43 | 53 → 6 |
| Gabriel Attal | 44 → 49 | 12 → 45 | 44 → 6 |

Sur l'ensemble :
- paires renseignées : 910 → 965 ;
- paires épuisées : 310 → 483 ;
- paires ouvertes : 580 → 352, soit 228 paires passées à renseignée ou épuisée ;
- questions à l'objectif (15 sur 18) : 3 → 5 ; 4 sont saturées sous l'objectif.

## Points laissés ouverts

- Villepin : 11 paires ouvertes.
  - Le conflit sur les normes agricoles.
  - Les prix planchers (proposition conditionnelle).
  - Le voile des mineures : citation à vérifier sur l'enregistrement LCI.
  - Le fret ferroviaire : écarté par la vérification.
  - Les autres paires n'ont qu'une preuve ambiguë ou une lacune REPORTED_UNVERIFIABLE ou HISTORICAL_ONLY, qui ne rendent pas la paire épuisée.
- Arthaud : 2 lacunes REPORTED_UNVERIFIABLE (salaires des enseignants, impôts de production).
- Registre de sources à nettoyer, signalé par l'orchestrateur. Rien n'a été modifié à la main, l'édition directe de data/corpus/sources/ étant interdite.
  - Attal : 6 sources inutilisées ou vides, et 2 pages de scrutin dont le texte a été reconstruit.
  - Glucksmann : date approximative de l'article de Public Sénat sur les retraites.
  - Asselineau : 2 sources lues dans l'Internet Archive.
- À décider : ajouter ou non WikiGlucksmann aux `aggregatorDomains`.

## Positions validées

| Candidat | Question | Valeur | Vérif. | Ancien |
|---|---|---|---|---|
| Villepin | international-aide-developpement-0-7 | +2 | +2 |  |
| Villepin | international-reconnaissance-etat-palestine | +2 | +2 |  |
| Villepin | defense-reduire-budget-armees | −2 | −2 |  |
| Villepin | defense-armes-ukraine | +1 | +1 |  |
| Villepin | defense-renoncer-modernisation-dissuasion | −2 | −2 |  |
| Villepin | defense-dissuasion-protection-europe-v2 | +1 | +1 |  |
| Villepin | democratie-referendum-initiative-citoyenne | +2 | +2 |  |
| Villepin | democratie-referendum-exceptionnel | −1 | −1 |  |
| Villepin | democratie-champ-referendum-inchange | +1 | +1 |  |
| Villepin | institutions-autonomie-fiscale-collectivites | +2 | +2 |  |
| Villepin | energie-accelerer-eolien-terrestre | +1 | +1 |  |
| Villepin | economie-participations-etat-industrie | +1 | +1 |  |
| Villepin | economie-baisse-depense-publique | +1 | +1 |  |
| Villepin | economie-controle-rachats-etrangers | +1 | +1 |  |
| Villepin | economie-prix-energie-reglementes | +1 | +1 |  |
| Villepin | economie-reduire-nombre-fonctionnaires | −1 | −1 |  |
| Villepin | economie-privatiser-audiovisuel-public | −1 | −1 |  |
| Villepin | fiscalite-baisse-prelevements-obligatoires | −1 | −1 |  |
| Villepin | fiscalite-impot-fortune-retabli | +2 | +2 |  |
| Villepin | fiscalite-reduire-allegements-cotisations | +1 | +1 |  |
| Villepin | fiscalite-supprimer-impots-production | +1 | +1 |  |
| Villepin | travail-retraite-capitalisation | +1 | +1 |  |
| Villepin | travail-smic-au-dela-inflation | −1 | −1 |  |
| Villepin | numerique-taxe-plateformes | +1 | +1 |  |
| Villepin | numerique-assouplir-regles-ia | −2 | −2 |  |
| Villepin | immigration-supprimer-droit-du-sol | −1 | −2 |  |
| Villepin | immigration-asile-examen-hors-europe-v2 | −1 | −2 |  |
| Villepin | immigration-francais-prioritaires-logement-social | −1 | −1 |  |
| Villepin | justice-courtes-peines-alternatives | −1 | −1 |  |
| Villepin | securite-pouvoirs-polices-municipales | +1 | +1 |  |
| Villepin | securite-recepisse-controles-identite | +2 | +2 |  |
| Villepin | education-salaires-enseignants-15-pourcent | +1 | +1 |  |
| Villepin | education-groupes-de-niveau-college | −1 | −1 |  |
| Villepin | environnement-taxe-carbone-importations | +2 | +2 |  |
| Villepin | environnement-assouplir-artificialisation | −1 | −1 |  |
| Villepin | agriculture-pesticides-moitie-2030 | +2 | +2 |  |
| Villepin | transport-petites-lignes-maintenues | +1 | +1 |  |
| Villepin | transport-autoroutes-concedees-v2 | −1 | −1 |  |
| Asselineau | economie-reduire-nombre-fonctionnaires | −2 | −2 | oui |
| Asselineau | education-postes-baisse-demographique | +1 | +1 | oui |
| Asselineau | international-renegocier-traites-competences | −1 | −1 |  |
| Attal | immigration-denoncer-accord-franco-algerien-1968 | +2 | +2 |  |
| Attal | international-utiliser-avoirs-russes-geles | +2 | +2 |  |
| Attal | democratie-referendum-exceptionnel | −1 | −2 |  |
| Attal | defense-renoncer-modernisation-dissuasion | −1 | −2 |  |
| Attal | energie-supprimer-aides-solaire-eolien | −2 | −2 |  |
| Arthaud | fiscalite-impot-fortune-retabli | +1 | +1 |  |
| Arthaud | economie-accords-libre-echange | −1 | −1 |  |
| Glucksmann | societe-aide-active-a-mourir | +2 | +2 |  |
| Glucksmann | economie-privatiser-audiovisuel-public | −1 | −2 |  |
| Glucksmann | international-utiliser-avoirs-russes-geles | +2 | +2 |  |
| Glucksmann | international-sortir-marche-europeen-electricite | −1 | −1 |  |
| Glucksmann | international-primaute-loi-nationale-v2 | −1 | −1 |  |
| Glucksmann | defense-renoncer-modernisation-dissuasion | −1 | −1 |  |
| Glucksmann | education-salaires-enseignants-15-pourcent | +1 | +1 |  |

### Écartées par la vérification

- Villepin, international-renegocier-traites-competences : Vise un pacte de souveraineté entre États volontaires plutôt qu'un nouveau traité ; rien de précis sur la renégociation des traités ni la restitution de compétences aux États.
- Villepin, institutions-competences-retour-etat-v2 : Rend l'État plus présent aux côtés des collectivités, compétentes « compétence par compétence » ; aucun transfert de compétences vers l'État n'est énoncé.
- Villepin, economie-accords-libre-echange : Critique les accords de type Mercosur et veut repenser la politique commerciale ; pas de position claire sur davantage d'accords, inférence trop lointaine.
- Villepin, fiscalite-reduire-droits-succession : Exonération jusqu'à 1 M€ en ligne directe mais taux de 50 à 60 % au-delà : réforme mixte, ni baisse ni hausse nette ; sens indéterminé.
- Villepin, travail-retraite-au-dela-64-ans : Il propose de supprimer l'âge légal au profit d'une durée de cotisation ; pas de relèvement de l'âge explicite ni de rejet explicite : sens indéterminé.
- Villepin, securite-hausse-effectifs-police : Citation sans chiffre ni gendarmerie : hausse des effectifs opérationnels via les polices municipales seulement ; lien insuffisant avec +10 % police et gendarmerie.
- Villepin, transport-subventionner-fret-ferroviaire : Veut reconstruire un fret compétitif sans mentionner de subvention ni de financement public précis ; lien trop lointain.
- Attal, fiscalite-impot-fortune-retabli : Texte adopté d'une proposition de loi dont rien n'indique qu'Attal soit signataire ; aucune mention de son nom ni vote nominatif dans la source.
- Attal, agriculture-retenues-eau-irrigation : Texte adopté (CMP) d'une proposition de loi ; le nom d'Attal n'y figure pas, ni comme signataire ni dans un vote nominatif.
- Attal, agriculture-alleger-normes-agricoles : Texte adopté (CMP) d'une proposition de loi ; le nom d'Attal n'y figure pas, ni comme signataire ni dans un vote nominatif.
- Glucksmann, economie-participations-etat-industrie : Document de parti (Acte un, Place publique, travail collectif de 300 experts) ; non présenté par lui dans le texte. Mesure visée : fonds régionaux, non participations de l'État.
- Glucksmann, international-reconnaissance-etat-palestine : Document de parti (Acte un) non présenté par lui dans le texte ; propose de reconnaître un État palestinien sans se prononcer sur la reconnaissance française de septembre 2025.
- Glucksmann, defense-reduire-budget-armees : Document de parti (Acte un) non présenté par lui dans le texte ; propos collectif, sans chiffre de budget.
- Glucksmann, sante-centres-sante-publics : Document de parti (Acte un) non présenté par lui dans le texte ; liste d'options locales (centres, maisons de santé, dispensaires), sans centres publics à médecins salariés par département.
- Glucksmann, institutions-competences-retour-etat-v2 : Propos personnels sur le rôle des maires et contre la centralisation parisienne, mais rien sur un transfert de compétences des collectivités vers l'État ; inférence trop lointaine.
- Glucksmann, justice-courtes-peines-alternatives : Document de parti (Acte un) non présenté par lui dans le texte ; vise les délits mineurs traités localement, sans remplacer les peines de moins d'un an.
