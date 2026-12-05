# Compte rendu — 2026-12-05-coeur-edouard-philippe-lot-1

Mode : PERSONALITY · Auteur : claude (sonnet) · Dates : 2026-12-05 → 2026-12-05 · État : completed

## 1. Périmètre de recherche

Les 57 paires ouvertes (spec 010, banque cœur, lot 1) d'Édouard Philippe, dans 17 thèmes (liste dans le journal YAML). Mode PERSONALITY : les sens favorable et défavorable ont été cherchés par question. [Fait vérifié] Aucune position (relue ou brouillon) n'existe pour ces 57 questions dans `data/corpus/positions/edouard-philippe.yaml`. Recherche non exhaustive : audio, vidéos et réseaux sociaux non explorés, deux pages d'information gouvernementale et une page Europe 1 en erreur 403.

## 2. Personnalités et thèmes couverts

Édouard Philippe (Horizons, candidat déclaré). 22 questions reçoivent au moins une preuve (dont 7 de type AMBIGUOUS, NO_DIRECT_EVIDENCE, gouvernement ou paraphrase, doublées d'une lacune), 41 reçoivent une lacune NOT_FOUND, NO_PERSONAL_POSITION ou REPORTED_UNVERIFIABLE, `societe-aide-active-a-mourir` reste couverte par la preuve existante `edouard-philippe-societe-001`.

## 3. Sources consultées

Retenues (enregistrées via `pnpm data:source fetch`) : pages Logement et Handicap du programme (20 novembre 2026), tribune « Le moment gaullien de l'Europe » (Le Grand Continent, 18 juin 2026), LCP du 9 octobre 2026 (L'Heure de vérité), Public Sénat (2017, 2018, 2019), Banque des Territoires (2018), discours du 4 avril 2018 (info.gouv.fr), Kyiv Post, Euronews. Déjà au registre et relues : 18 pages du programme, priorités, discours de Reims et de l'Adidas Arena. Rejetées ou inaccessibles : Europe 1 (403), info.gouv.fr ferroviaire (403), Réussir 2019 (seconde main), ÉlyséeScope (agrégateur, piste), LCP du 18 novembre 2026 (sans propos utile). Détail dans `sourcesConsulted`.

## 4. Citations et preuves ajoutées

23 preuves, journal `2026-12-05-coeur-edouard-philippe-lot-1`. Toutes les citations `VERIFIED_QUOTE` ont été retrouvées mot pour mot dans le texte brut en cache.

| Preuve | Question | Qualification | Sens suggéré | Citation (début) |
|---|---|---|---|---|
| immigration-003 | immigration-denoncer-accord-franco-algerien-1968 | EXPLICIT_SUPPORT | +2 | « Édouard Philippe veut dénoncer cet accord pour reprendre le contrôle des flux migratoires… » (programme, 12 nov. 2026) |
| immigration-004 | idem | EXPLICIT_SUPPORT | +2 | « Dès juin 2023, j'ai été le premier responsable politique à dénoncer l'accord franco-algérien. » (Reims, 10 mai 2026) |
| immigration-005 | immigration-regularisation-metiers-tension | QUALIFIED_OPPOSITION | -1 | « Pas de régularisation massive. … des quotas pour choisir notre immigration économique. » |
| immigration-006 | immigration-titre-sejour-longue-duree | QUALIFIED_OPPOSITION | -1 | « réduire très sensiblement le nombre de titres de séjour délivrés chaque année pour des étrangers qui veulent s'installer en France » (LCP, 8 oct. 2026) |
| immigration-007 | immigration-visas-professions-qualifiees-v2 | AMBIGUOUS | aucun | « … nous aurons besoin d'accueillir … des médecins, des aides-soignants, des ingénieurs étrangers … maîtriser ce flux plutôt que de le subir » |
| immigration-008 | immigration-asile-examen-hors-europe-v2 | NO_DIRECT_EVIDENCE | aucun | « Utiliser les centres de retour prévus par le règlement européen retour. » |
| environnement-001 | environnement-calendrier-logements-mal-isoles | EXPLICIT_OPPOSITION | -2 | « … un moratoire sur l'interdiction de location des passoires thermiques pendant la durée du quinquennat. » (20 nov. 2026) |
| fiscalite-001 | fiscalite-reduire-droits-succession | QUALIFIED_SUPPORT | +1 | « … doubler les plafonds de donation du vivant aux enfants et aux petits-enfants… » (donations, pas successions) |
| fiscalite-002 | fiscalite-baisse-prelevements-obligatoires | QUALIFIED_SUPPORT | +1 | « … baisser de 50 milliards d'euros les impôts de production, en supprimant autant d'aides publiques improductives. » |
| institutions-001 | institutions-competences-retour-etat-v2 | QUALIFIED_OPPOSITION | -1 | « Il veut confier aux maires la responsabilité pleine et entière … d'attribuer les logements sociaux… » |
| institutions-002 | institutions-proportionnelle-legislatives | QUALIFIED_SUPPORT | 0 | « Chacun peut comprendre qu'on ne peut pas durablement mettre à extérieur de l'Assemblée des courants politiques puissants » (20 juin 2017, HISTORICAL) |
| institutions-003 | institutions-supprimer-senat | QUALIFIED_OPPOSITION (gouvernement) | non personnel | « une réduction de 30% du nombre de députés et de sénateurs… » (4 avril 2018) |
| democratie-001 | democratie-referendum-initiative-citoyenne | QUALIFIED_OPPOSITION | -1 | « Ce que je crois compliqué dans le RIC … revenir de façon systématique sur des décisions … démocratie représentative » (30 janv. 2019) |
| democratie-002 | democratie-referendum-exceptionnel | QUALIFIED_SUPPORT | 0 | « Le référendum peut être un bon instrument dans une démocratie, mais pas sur n'importe quel sujet ni dans n'importe quelles conditions. » (16 déc. 2018) |
| democratie-003 | democratie-champ-referendum-inchange | AMBIGUOUS | aucun | « Je pense qu'on peut imaginer une sortie du grand débat sur quelques questions, probablement pas sur toutes, avec l'utilisation du référendum. » (30 janv. 2019) |
| travail-001 | travail-smic-au-dela-inflation | QUALIFIED_OPPOSITION | -1 | « Notre politique, c'est pas de faire des coups de pouce au Smic… » (28 nov. 2018) |
| transport-001 | transport-petites-lignes-maintenues | QUALIFIED_SUPPORT | +1 | « Je ne suivrai pas le rapport Spinetta sur ce point. On ne décide pas la fermeture de 9.000 km de lignes depuis Paris… » (26 févr. 2018) |
| energie-001 | energie-petits-reacteurs-modulaires | QUALIFIED_SUPPORT | +1 | « … construire de nouveaux réacteurs, développer les SMR… » (Grand Continent, 18 juin 2026) |
| defense-001 | defense-armes-ukraine | QUALIFIED_SUPPORT | +1 | « Ne pas soutenir Kiev, c'est choisir une Europe faible. Y mettre des conditions, c'est annoncer à l'avance nos renoncements futurs. » |
| economie-001 | economie-controle-rachats-etrangers | QUALIFIED_SUPPORT | +1 | « … filtrer les investissements dans les secteurs stratégiques. » (niveau européen) |
| economie-002 | economie-accords-libre-echange | AMBIGUOUS | aucun | « … construire avec eux des partenariats … énergie, commerce, infrastructures… » |
| international-001 | international-utiliser-avoirs-russes-geles | EXPLICIT_SUPPORT (non vérifié) | non utilisable | Paraphrase d'une dépêche AFP en anglais (Kyiv Post), original français non retrouvé |
| education-001 | education-postes-baisse-demographique | AMBIGUOUS | aucun | « … faisons de cette transition démographique une chance, pour mieux payer les professeurs… » |

[Interprétation] Les preuves de 2017 à 2019 sont des propos de Premier ministre : HISTORICAL, à ne pas lire comme position de candidat sans corroboration récente.

## 5. Sources ayant corroboré des éléments existants

Aucun. (immigration-004 vient du discours de Reims, source différente de immigration-003, mais c'est un propos distinct à la première personne, enregistré comme preuve séparée.)

## 6. Corrections effectuées

Aucun.

## 7. Doublons évités

[Fait vérifié] `edouard-philippe-societe-001` (TF1, janvier 2025) n'est pas dupliquée pour `societe-aide-active-a-mourir`. La citation de `democratie-002` (Les Échos, 2018) n'est pas réutilisée pour `democratie-champ-referendum-inchange` (la validation l'imposerait en corroboration) : `democratie-003` porte une autre phrase (France Inter, 2019).

## 8. Éléments non vérifiés ou non résolus

- international-001 : propos sur les avoirs russes rapportés en anglais, date et original français inconnus ; PARAPHRASE.
- Palestine : communiqué de juillet 2025 rapporté par Europe 1 (page en 403), non lu.
- Entretien France 2 du 8 octobre 2026 : transcription intégrale non consultée.
- Date de l'Adidas Arena : en-tête « 5 juillet 2025 » contre registre et contexte 2026 ; 2026 retenu.
- [Hypothèse] ÉlyséeScope attribue à Philippe une opposition à la proportionnelle le 22 mai 2025 ; aucune source primaire retrouvée.

## 9. Changements de statut de candidature identifiés

Aucun. Statut DECLARED inchangé.

## 10. Contradictions et évolutions de position

[Fait vérifié] Décembre 2018 (Les Échos) : « Je ne vois pas comment on peut être contre son principe » ; 30 janvier 2019 (France Inter) : opposition redite au RIC. Chronologie conservée (democratie-001, 002) : principe du référendum admis, RIC refusé, RIP à faciliter. Aucune contradiction non résolue.

## 11. Lacunes documentaires restantes

41 lacunes, toutes avec `personality: edouard-philippe` et `question`. NO_PERSONAL_POSITION (12) : immigration-asile-examen-hors-europe-v2, immigration-visas-professions-qualifiees-v2, immigration-francais-prioritaires-logement-social, economie-accords-libre-echange, international-primaute-loi-nationale-v2, fiscalite-reduire-allegements-cotisations, institutions-supprimer-senat, institutions-autonomie-fiscale-collectivites, societe-interdire-voile-mineures-espace-public, defense-dissuasion-protection-europe-v2, education-postes-baisse-demographique, democratie-champ-referendum-inchange. REPORTED_UNVERIFIABLE (2) : international-reconnaissance-etat-palestine, international-utiliser-avoirs-russes-geles (non reconnues par `data:core`, elles laissent la paire ouverte). NOT_FOUND pour les autres : immigration-ame-soins-urgents, immigration-amende-sejour-irregulier, immigration-voies-legales-travail-ue, immigration-vote-local-etrangers-v2, economie-participations-etat-industrie, economie-prix-energie-reglementes, economie-nationaliser-arcelormittal, economie-privatiser-audiovisuel-public, international-aide-developpement-0-7, international-quitter-commandement-otan, international-sortir-marche-europeen-electricite, democratie-referendum-politique-immigration, fiscalite-baisse-impot-societes, energie-accelerer-eolien-terrestre, energie-supprimer-aides-solaire-eolien, environnement-supprimer-zfe, environnement-assouplir-artificialisation, societe-signes-religieux-competitions-sportives, transport-autoroutes-concedees-v2, transport-concurrence-ferroviaire, agriculture-pesticides-moitie-2030, agriculture-prix-plancher-agricoles, education-groupes-de-niveau-college, numerique-taxe-plateformes, numerique-donnees-sante-hebergeurs-europeens, sante-centres-sante-publics, securite-recepisse-controles-identite. NOT_FOUND ne vaut ni neutralité ni opposition.

## 12. Fichiers créés ou modifiés

- `data/recherche/preuves/edouard-philippe.yaml` (23 preuves ajoutées en fin de fichier)
- `data/recherche/journaux/2026-12-05-coeur-edouard-philippe-lot-1.yaml` et `.md`
- `data/corpus/sources/edouard-philippe.yaml` (sources ajoutées via `pnpm data:source fetch` ; la source Logement porte publishedAt 2026-11-12 par erreur d'argument, la page est du 20 novembre 2026)

## 13. Arbitrages nécessitant une intervention humaine

Aucun signalement requis : aucune position n'existe pour ces questions, donc aucun POSITION_REVIEW obligatoire. Points de jugement pour l'orchestrateur : (1) valeurs QUALIFIED_SUPPORT limites (fiscalite-001, fiscalite-002, institutions-002, democratie-002) ; (2) institutions-003 est une position de gouvernement, non transcriptible en position personnelle ; (3) international-001 non utilisable sans l'original français.
