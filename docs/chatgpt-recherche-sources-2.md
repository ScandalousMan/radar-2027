# Recherche de sources avec ChatGPT, deuxième campagne

Généré le 2026-12-22 depuis la version 8 (88 questions prêtes, 17 candidats déclarés). Remplace [la première campagne](chatgpt-recherche-sources.md) pour les nouvelles recherches.

**Mode d'emploi** : une conversation ChatGPT neuve par candidat, en mode recherche approfondie. Coller le prompt commun puis la fiche du candidat dans le même message. Rapporter le fichier JSON à l'agent : chaque page est rouverte et chaque citation vérifiée avant tout enregistrement.

**Question prête** : publiée en v8, donc renseignée pour au moins 8 candidats (deux exceptions à 7, en santé et en sécurité, pour garder 3 questions par thème). **Minimum par thème** : 60 % des questions prêtes du thème, arrondi au-dessus. Un candidat au minimum partout atteint 60/88.

## Minimum par thème

| Thème | Questions prêtes | Minimum par candidat | Questions en réserve |
|---|---|---|---|
| International | 5 | 3 | 15 |
| Société | 4 | 3 | 15 |
| Économie | 8 | 5 | 13 |
| Fiscalité | 7 | 5 | 13 |
| Immigration | 11 | 7 | 9 |
| Santé | 3 | 2 | 14 |
| Sécurité | 3 | 2 | 17 |
| Justice | 6 | 4 | 11 |
| Institutions | 3 | 2 | 16 |
| Démocratie | 4 | 3 | 16 |
| Numérique | 3 | 2 | 14 |
| Agriculture | 4 | 3 | 14 |
| Travail | 6 | 4 | 13 |
| Défense | 4 | 3 | 13 |
| Environnement | 4 | 3 | 14 |
| Transport | 4 | 3 | 13 |
| Énergie | 6 | 4 | 6 |
| Éducation | 3 | 2 | 10 |

## Thèmes sous le minimum, par candidat

| Candidat | Couverture | Thèmes sous le minimum | Preuves à trouver |
|---|---|---|---|
| Dominique de Villepin | 34/88 (39 %) | Société 0/4, Santé 0/3, Institutions 0/3, Justice 1/6, Énergie 1/6, Immigration 2/11, International 1/5, Sécurité 1/3, Numérique 1/3, Éducation 1/3, Agriculture 2/4, Travail 3/6, Environnement 2/4, Transport 2/4, Fiscalité 4/7 | 28 |
| Anasse Kazib | 37/88 (42 %) | Justice 0/6, Démocratie 0/4, Agriculture 0/4, Environnement 0/4, Numérique 0/3, International 1/5, Société 1/4, Énergie 2/6, Santé 1/3, Institutions 1/3, Économie 4/8, Défense 2/4, Transport 2/4, Fiscalité 4/7 | 27 |
| Nathalie Arthaud | 38/88 (43 %) | Justice 0/6, Énergie 0/6, International 0/5, Environnement 0/4, Sécurité 0/3, Numérique 0/3, Démocratie 1/4, Agriculture 1/4, Institutions 1/3, Économie 4/8, Défense 2/4 | 25 |
| Delphine Batho | 43/88 (49 %) | Immigration 1/11, International 1/5, Société 1/4, Démocratie 1/4, Institutions 1/3, Numérique 1/3, Éducation 1/3, Justice 3/6, Travail 3/6, Défense 2/4, Fiscalité 4/7 | 19 |
| François Asselineau | 50/88 (57 %) | Santé 0/3, Sécurité 0/3, Immigration 2/11, Fiscalité 3/7, Société 2/4, Justice 3/6, Agriculture 2/4, Environnement 2/4 | 15 |
| Édouard Philippe | 51/88 (58 %) | International 1/5, Société 1/4, Institutions 1/3, Immigration 4/11, Démocratie 2/4, Agriculture 2/4, Environnement 2/4, Transport 2/4, Énergie 3/6 | 13 |
| Raphaël Glucksmann | 54/88 (61 %) | Justice 0/6, Société 1/4, Santé 1/3, Institutions 1/3, Environnement 2/4, Transport 2/4, Immigration 6/11, Fiscalité 4/7 | 12 |
| Juan Branco | 58/88 (66 %) | Sécurité 0/3, Société 1/4, Travail 2/6, Numérique 1/3, Justice 3/6, Fiscalité 4/7 | 9 |
| Florian Philippot | 63/88 (72 %) | Environnement 1/4, Santé 1/3, Numérique 1/3, Éducation 1/3, Agriculture 2/4, Fiscalité 4/7 | 7 |
| Éric Zemmour | 63/88 (72 %) | Sécurité 0/3, Démocratie 1/4, Santé 1/3, Institutions 1/3, Éducation 1/3, Société 2/4, Travail 3/6, Défense 2/4, Transport 2/4 | 11 |
| Bruno Retailleau | 64/88 (73 %) | Transport 0/4, Santé 0/3, Sécurité 1/3, International 2/5 | 7 |
| Gabriel Attal | 65/88 (74 %) | Transport 1/4, International 2/5, Société 2/4, Démocratie 2/4, Immigration 6/11 | 6 |
| David Lisnard | 66/88 (75 %) | Transport 0/4, Santé 1/3, Société 2/4, Agriculture 2/4 | 6 |
| Fabien Roussel | 73/88 (83 %) | Société 2/4, Justice 3/6, Environnement 2/4 | 3 |
| Nicolas Dupont-Aignan | 74/88 (84 %) | Santé 1/3, Agriculture 2/4 | 2 |
| Jean-Luc Mélenchon | 75/88 (85 %) | Défense 1/4 | 2 |
| Marine Le Pen | 83/88 (94 %) | Santé 1/3 | 1 |

## Prompt commun

```text
Tu es documentaliste sur la présidentielle française de 2027. Je construis un comparateur public et neutre des positions des candidats. Ta mission : trouver des PREUVES VÉRIFIABLES de ce que UNE personne a elle-même dit, écrit, signé ou voté sur des énoncés précis. Tu ne juges pas, tu ne notes pas, tu ne résumes pas de programme. La fiche de la personne suit ce prompt.

OBJECTIF, DANS CET ORDRE
1. Atteindre le minimum de preuves de chaque thème prioritaire (« il manque N » dans la fiche). Une preuve dans un thème encore sous son minimum vaut plus que trois preuves dans un thème déjà couvert.
2. Ensuite seulement, les autres énoncés manquants.
3. En dernier, les énoncés bonus.
Ne force jamais une preuve pour atteindre un minimum : un minimum non atteint est un résultat acceptable.

MÉTHODE : PARTIR DES DOCUMENTS, PAS DES ÉNONCÉS
Une recherche énoncé par énoncé a déjà été faite et donne surtout du vide. Procède autrement :
A. Dresse d'abord l'inventaire des documents longs où la personne s'exprime elle-même, surtout depuis septembre 2026 : grands entretiens, débats et grands oraux (organisations patronales, syndicats, maires, agriculteurs, soignants, enseignants, ONG), matinales radio et télévision, podcasts et chaînes vidéo, discours de meeting, livres, tribunes signées, presse régionale et spécialisée, réponses écrites aux questionnaires d'associations, auditions, communiqués, publications de ses comptes officiels.
B. Lis chaque document en entier et confronte-le à TOUS les énoncés de la fiche. Un seul entretien peut en couvrir cinq.
C. Finis par des recherches ciblées sur les thèmes encore sous leur minimum, avec les mots que la personne emploierait, pas ceux de l'énoncé, et dans les deux sens (pour et contre).
La fiche liste des sources déjà exploitées : ne les rapporte pas, sauf passage précis qui répond à un énoncé manquant. Le signe ★ marque les énoncés jamais cherchés : commence par eux à priorité égale.
Les votes à l'Assemblée nationale (2017-2026) des députés sont déjà dépouillés : ne les cherche pas.

CE QUI COMPTE COMME PREUVE
- Ses propos (entretien, discours, débat), ses écrits (livre, tribune, communiqué, compte officiel), le programme de sa candidature, un texte ou un amendement où son NOM figure parmi les signataires, un vote nominatif au Parlement européen ou au Sénat.
- Le programme du parti qu'elle préside : accepté, mais marque-le « document_de_parti ». Le programme d'un parti qu'elle ne préside pas, ou d'une coalition : refusé.
- Presse : seulement si elle cite ses mots entre guillemets.

CE QUI SERA REJETÉ (erreurs constatées lors de la première recherche : 78 énoncés traités, 14 preuves retenues)
- Paraphrase sans citation : classe-la en « piste », jamais en « preuve ».
- Citation traduite, ou en anglais alors que la personne parlait français.
- Sites agrégateurs ou comparateurs de programmes (votezpour, election.fr, programmes-2027, dechiffrer2027, pourquijevote et semblables), Wikipédia, posts LinkedIn de tiers. Ils peuvent te guider vers l'original ; seul l'original compte.
- Page introuvable ou que tu n'as pas ouverte toi-même. Pour les questionnaires d'associations (SINGA par exemple), copie la question posée et la réponse entière, car ces pages ont disparu lors de notre contrôle.
- Vidéo ou audio sans horodatage. Donne le minutage (hh:mm:ss) et la phrase exacte en français ; signale si elle vient d'une transcription automatique.
- Mesure voisine. L'énoncé dit « 10 % », « doit être supprimé », « obligatoire » : une source qui dit « renforcer », « réformer », « encourager » ne suffit pas.
- Propos d'un proche, d'un porte-parole, d'un ministre ou du groupe parlementaire sans son nom.
- Déduction depuis l'idéologie, le parti ou une position sur un autre sujet.

TEST OBLIGATOIRE AVANT DE CLASSER EN « PREUVE »
Relis l'énoncé, puis la citation seule, sans le contexte. Un lecteur de bonne foi peut-il dire si la personne approuve ou refuse CETTE mesure ? Si oui : preuve. S'il hésite, ou si la réponse dépend d'une condition : piste, en expliquant pourquoi. Si deux propos se contredisent, donne les deux avec leurs dates.

RÈGLES DE FIABILITÉ
- N'invente ni citation, ni date, ni URL. Citation copiée mot pour mot, 300 caractères au plus, sans points de suspension qui changent le sens.
- URL complète et publique de la page originale, pas de référence interne du type « turn… ». Si le site est payant ou bloque les robots, indique-le et ajoute si possible une seconde source ouverte (vie-publique.fr pour les discours officiels, archive du média, vidéo d'origine).
- Date = jour où la personne s'est exprimée. Privilégie 2024-2026 ; accepte 2017-2023 si rien de plus récent, avec « ancien » à vrai. Signale tout revirement.
- Deux sources au plus par énoncé, la plus directe d'abord.

DÉROULEMENT
Travaille d'une traite sur toute la fiche, sans me demander de confirmation. Rends :
1. Un tableau : thème prioritaire | minimum manquant | preuves trouvées | minimum atteint (oui/non).
2. Un fichier JSON téléchargeable (UTF-8), à défaut un seul bloc de code, exactement de cette forme :

{
  "personne": "…",
  "date_recherche": "JJ/MM/AAAA",
  "resultats": [
    {
      "id": "identifiant exact de la fiche",
      "classement": "preuve | piste",
      "sens": "approuve | refuse | nuancé",
      "citation": "mots exacts, en français",
      "contexte": "question posée ou phrase précédente et suivante",
      "nature": "propos | écrit | programme_candidat | document_de_parti | cosignature | vote_nominatif | presse_citant",
      "titre_source": "…",
      "media_ou_editeur": "…",
      "date": "JJ/MM/AAAA",
      "url": "https://…",
      "reperage": "minutage, page ou intertitre",
      "acces": "ouvert | payant | robots_bloqués",
      "ancien": false,
      "pourquoi": "une phrase : en quoi la citation répond à l'énoncé exact"
    }
  ],
  "sans_resultat": ["id", "id"],
  "documents_lus": [ { "titre": "…", "date": "…", "url": "…" } ],
  "documents_reperes_non_lus": [ { "titre": "…", "url": "…", "raison": "payant, vidéo sans transcription…" } ]
}

Chaque identifiant de la fiche figure soit dans « resultats », soit dans « sans_resultat ». Une réponse courte et exacte vaut mieux qu'une réponse complète et fragile.
```

## Fiches par candidat, des moins couverts aux plus couverts

### 1. Dominique de Villepin — 34/88, 15 thème(s) prioritaire(s)

```text
PERSONNE : Dominique de Villepin (La France humaniste), candidat·e à la présidentielle 2027.
Couverture actuelle : 34 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (28 preuves à trouver au minimum) ===

[Société] 0 sur 4 documentés, il manque 3 preuves parmi :
- societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Santé] 0 sur 3 documentés, il manque 2 preuves parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Institutions] 0 sur 3 documentés, il manque 2 preuves parmi :
- institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
- institutions-supprimer-senat : Le Sénat doit être supprimé.
- institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.

[Justice] 1 sur 6 documentés, il manque 3 preuves parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Énergie] 1 sur 6 documentés, il manque 3 preuves parmi :
- energie-reduire-part-nucleaire : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
- energie-nouveaux-reacteurs-au-dela-epr2 ★ : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

[Immigration] 2 sur 11 documentés, il manque 5 preuves parmi :
- immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
- immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-regularisation-cinq-ans ★ : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[International] 1 sur 5 documentés, il manque 2 preuves parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
- international-renegocier-traites-competences ★ : Les traités européens doivent être renégociés pour rendre des compétences aux États.
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Sécurité] 1 sur 3 documentés, il manque 1 preuve parmi :
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
- securite-hausse-effectifs-police ★ : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.

[Numérique] 1 sur 3 documentés, il manque 1 preuve parmi :
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.
- numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.

[Éducation] 1 sur 3 documentés, il manque 1 preuve parmi :
- education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-alleger-normes-agricoles ★ : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

[Travail] 3 sur 6 documentés, il manque 1 preuve parmi :
- travail-retraite-62-ans ★ : L'âge légal de départ à la retraite doit être ramené à 62 ans.
- travail-durcir-indemnisation-chomage : Les règles d'indemnisation du chômage doivent être durcies.
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.

[Environnement] 2 sur 4 documentés, il manque 1 preuve parmi :
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Transport] 2 sur 4 documentés, il manque 1 preuve parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-subventionner-fret-ferroviaire ★ : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-reduire-droits-succession ★ : Les droits de succession doivent être réduits pour les transmissions familiales.
- fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Démocratie]
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 87) ===
- Réussir à nouveau, chapitre 6 : La République courageuse (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-6.html
- Réussir à nouveau, chapitre 8 : La démocratie de consentement (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-8.html
- Big Bang : La règle républicaine (chronique signée, La France humaniste) : https://lafrancehumaniste.fr/articles/big-bang-la-regle-republicaine.html
- Réussir à nouveau, chapitre 3 (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-3.html
- Réussir à nouveau, chapitre 22 (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-22.html
- Réussir à nouveau, chapitre 11 : Protégeons les Français, portons la voix de la France (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-11.html
- Le pouvoir de dire Non (doctrine signée Dominique de Villepin, Le Grand Continent) : https://legrandcontinent.eu/fr/2025/04/07/doctrine-villepin-le-pouvoir-de-dire-non/
- L'humanisme à l'ère de l'intelligence artificielle (chronique signée, La France humaniste) : https://lafrancehumaniste.fr/articles/humanisme-intelligence-artificielle.html
- Réussir à nouveau, chapitre 1 : Et si on se disait tout ? (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-1.html
- Refonder l'école pour refaire société (chronique signée, La France humaniste) : https://lafrancehumaniste.fr/articles/refonder-lecole-pour-refaire-societe.html
- La bifurcation écologique (chronique de Dominique de Villepin) : https://lafrancehumaniste.fr/articles/la-bifurcation-ecologique.html
- Réussir à nouveau, chapitre 2 : Un peu de sérieux ! (La France humaniste) : https://lafrancehumaniste.fr/programme/reussir-a-nouveau/chapitre-2.html

À savoir : programme (25 chapitres) et 53 chroniques signées déjà lus, sauf les propositions numérotées des chapitres 19, 21 et 23, dont nous n'avons que l'introduction : cherche leur texte complet.
```

### 2. Anasse Kazib — 37/88, 14 thème(s) prioritaire(s)

```text
PERSONNE : Anasse Kazib (Révolution permanente), candidat·e à la présidentielle 2027.
Couverture actuelle : 37 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (27 preuves à trouver au minimum) ===

[Justice] 0 sur 6 documentés, il manque 4 preuves parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Démocratie] 0 sur 4 documentés, il manque 3 preuves parmi :
- democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
- democratie-referendum-exceptionnel : Le recours au référendum doit rester exceptionnel.
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
- democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Agriculture] 0 sur 4 documentés, il manque 3 preuves parmi :
- agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

[Environnement] 0 sur 4 documentés, il manque 3 preuves parmi :
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
- environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Numérique] 0 sur 3 documentés, il manque 2 preuves parmi :
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
- numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.

[International] 1 sur 5 documentés, il manque 2 preuves parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-quitter-commandement-otan ★ : La France doit quitter le commandement intégré de l'OTAN.
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Société] 1 sur 4 documentés, il manque 2 preuves parmi :
- societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Énergie] 2 sur 6 documentés, il manque 2 preuves parmi :
- energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
- institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.

[Économie] 4 sur 8 documentés, il manque 1 preuve parmi :
- economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
- economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
- economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.

[Défense] 2 sur 4 documentés, il manque 1 preuve parmi :
- defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Transport] 2 sur 4 documentés, il manque 1 preuve parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
- fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
- fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Immigration]
- immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.

[Sécurité]
- securite-pouvoirs-polices-municipales ★ : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 19) ===
- Programme 2022 d'Anasse Kazib et Révolution Permanente (anasse2027.fr, PDF) : https://anasse2027.fr/programme/programme-2022.pdf
- Programme : Anasse Kazib 2027 (anasse2027.fr) : https://anasse2027.fr/programme
- Dépliant Anasse 2027 « Faire entendre la voix de notre classe » (anasse2027.fr, PDF) : https://anasse2027.fr/programme/depliant-anasse-2027.pdf
- Présidentielle 2027 : Anasse Kazib veut faire entendre la voix de la nouvelle classe ouvrière (Révolution permanente) : https://www.revolutionpermanente.fr/Presidentielle-2027-Anasse-Kazib-veut-faire-entendre-la-voix-de-la-nouvelle-classe-ouvriere
- « La conférence sociale ne distribuera que des miettes ! » : Anasse Kazib appelle à durcir la mobilisation (Révolution Permanente) : https://www.revolutionpermanente.fr/La-conference-sociale-ne-distribuera-que-des-miettes-Anasse-Kazib-appelle-a-durcir-la-mobilisation
- « Avec la grève, on touche le grand patronat au portefeuille » : entretien d'Anasse Kazib à Reporterre : https://reporterre.net/Anasse-Kazib-Avec-la-greve-on-touche-le-grand-patronat-au-portefeuille
- « Vaincre le grand patronat ou capituler » : discours d'Anasse Kazib au meeting de Révolution Permanente du 21 novembre 2026 (Révolution Permanente) : https://www.revolutionpermanente.fr/Vaincre-le-grand-patronat-ou-capituler-Anasse-Kazib-presente-sa-candidature-au-meeting-de-RP
- Crise de Ceuta : pourquoi les révolutionnaires défendent l'ouverture des frontières ? Billet d'Anasse Kazib (Révolution Permanente) : https://www.revolutionpermanente.fr/Crise-de-Ceuta-pourquoi-les-revolutionnaires-defendent-l-ouverture-des-frontieres-Billet-d-Anasse
- « La crise à Ceuta et Melilla rappelle qu'il faut mettre fin à l'Europe forteresse. » Billet d'Anasse Kazib (Révolution Permanente) : https://www.revolutionpermanente.fr/La-crise-a-Ceuta-et-Melilla-rappelle-qu-il-faut-mettre-fin-a-l-Europe-forteresse-Billet-d-Anasse
- « Militarisme, extrême-droite : construire un INTERNATIONALISME ouvrier » : discours d'Anasse Kazib (Révolution Permanente) : https://www.revolutionpermanente.fr/Militarisme-extreme-droite-construire-un-INTERNATIONALISME-ouvrier-discours-d-Anasse-Kazib
- « Annoncer 54 milliards d'euros d'économies, c'est de la provocation » : billet d'Anasse Kazib (Révolution Permanente) : https://www.revolutionpermanente.fr/Annoncer-54-milliards-d-euros-d-economies-c-est-de-la-provocation-Billet-d-Anasse-Kazib
- « La retraite à 60 ans c'est possible ! » : tribune d'Anasse Kazib (Révolution Permanente, republiée le 2019-07-18) : https://www.revolutionpermanente.fr/Tribune-La-retraite-a-60-ans-c-est-possible
```

### 3. Nathalie Arthaud — 38/88, 11 thème(s) prioritaire(s)

```text
PERSONNE : Nathalie Arthaud (Lutte ouvrière), candidat·e à la présidentielle 2027.
Couverture actuelle : 38 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (25 preuves à trouver au minimum) ===

[Justice] 0 sur 6 documentés, il manque 4 preuves parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Énergie] 0 sur 6 documentés, il manque 4 preuves parmi :
- energie-reduire-part-nucleaire : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
- energie-nouveaux-reacteurs-au-dela-epr2 : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
- energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

[International] 0 sur 5 documentés, il manque 3 preuves parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
- international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Environnement] 0 sur 4 documentés, il manque 3 preuves parmi :
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
- environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Sécurité] 0 sur 3 documentés, il manque 2 preuves parmi :
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[Numérique] 0 sur 3 documentés, il manque 2 preuves parmi :
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
- numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.

[Démocratie] 1 sur 4 documentés, il manque 2 preuves parmi :
- democratie-referendum-exceptionnel : Le recours au référendum doit rester exceptionnel.
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
- democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Agriculture] 1 sur 4 documentés, il manque 2 preuves parmi :
- agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-supprimer-senat : Le Sénat doit être supprimé.
- institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.

[Économie] 4 sur 8 documentés, il manque 1 preuve parmi :
- economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
- economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
- economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Défense] 2 sur 4 documentés, il manque 1 preuve parmi :
- defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Société]
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.

[Fiscalité]
- fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
- fiscalite-supprimer-impots-production ★ : Les impôts de production payés par les entreprises doivent être supprimés.

[Immigration]
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.

[Transport]
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Éducation]
- education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 72) ===
- Fête annuelle de Lutte ouvrière, mai 2026 : Nathalie Arthaud, présidentielle 2027 (Lutte ouvrière, PDF) : https://www.lutte-ouvriere.org/medias/document/fichiers/2026/06/brochure-ete-2026.pdf
- Réponse de Nathalie Arthaud au questionnaire TDIE sur les transports, présidentielle 2022 (Lutte ouvrière, PDF) : https://audio.lutte-ouvriere.org/medias/presentation/fichiers/2022/03/TDIE-transports-NathalieArthaud2022.pdf
- Dette, budget, inflation : les capitalistes encaissent, les travailleurs paient : éditorial signé Nathalie Arthaud (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/dette-budget-inflation-capitalistes-encaissent-travailleurs-paient-196520.html
- Le camp des travailleurs : dépliant de campagne de Nathalie Arthaud (Lutte ouvrière, PDF) : https://www.lutte-ouvriere.org/medias/document/fichiers/2026/11/Depliant-NA-3nov.pdf
- Saignée pour les classes populaires, jackpot pour les marchands d'armes : éditorial signé Nathalie Arthaud (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/saignee-classes-populaires-jackpot-marchands-darmes-185617.html
- Interdiction des licenciements sous peine de réquisition : éditorial signé Nathalie Arthaud (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/interdiction-licenciements-sous-peine-requisition-184019.html
- Fête de Lutte ouvrière 2026 : discours de Nathalie Arthaud, dimanche (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/brochures/fete-lutte-ouvriere-2026-discours-nathalie-arthaud-dimanche-194655.html
- Faisons entendre notre colère, défendons nos intérêts de travailleurs : éditorial signé Nathalie Arthaud (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/faisons-entendre-colere-defendons-interets-travailleurs-186993.html
- Une politique écologique conséquente, c'est renverser le capitalisme : éditorial signé Nathalie Arthaud (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/politique-ecologique-consequente-cest-renverser-capitalisme-195906.html
- Dépliant de campagne de la liste Lutte ouvrière conduite par Nathalie Arthaud, européennes 2024 (Lutte ouvrière, PDF) : https://WWW.LUTTE-OUVRIERE.ORG/medias/document/fichiers/2024/04/Europeennes-2024-depliant-campagne.pdf
- Travailleurs français, algériens ou originaires des quatre coins du monde : mêmes patrons, même combat : éditorial (Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/editoriaux/travailleurs-francais-algeriens-originaires-quatre-coins-monde-patrons-combat-182357.html
- Loi immigration : une attaque contre tous les travailleurs (communiqué de Nathalie Arthaud, Lutte ouvrière) : https://www.lutte-ouvriere.org/portail/communiques/loi-immigration-une-attaque-contre-tous-les-travailleurs-728294.html
```

### 4. Delphine Batho — 43/88, 11 thème(s) prioritaire(s)

```text
PERSONNE : Delphine Batho (Génération Écologie), candidat·e à la présidentielle 2027.
Couverture actuelle : 43 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (19 preuves à trouver au minimum) ===

[Immigration] 1 sur 11 documentés, il manque 6 preuves parmi :
- immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
- immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
- immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[International] 1 sur 5 documentés, il manque 2 preuves parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
- international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
- international-sortir-marche-europeen-electricite ★ : La France doit sortir du marché européen de l'électricité.

[Société] 1 sur 4 documentés, il manque 2 preuves parmi :
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Démocratie] 1 sur 4 documentés, il manque 2 preuves parmi :
- democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
- democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
- democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
- institutions-supprimer-senat : Le Sénat doit être supprimé.

[Numérique] 1 sur 3 documentés, il manque 1 preuve parmi :
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
- numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.

[Éducation] 1 sur 3 documentés, il manque 1 preuve parmi :
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
- education-salaires-enseignants-15-pourcent : Le salaire de l'ensemble des enseignants doit augmenter d'au moins 15 % au cours du prochain quinquennat.

[Justice] 3 sur 6 documentés, il manque 1 preuve parmi :
- justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.

[Travail] 3 sur 6 documentés, il manque 1 preuve parmi :
- travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
- travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.

[Défense] 2 sur 4 documentés, il manque 1 preuve parmi :
- defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
- fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
- economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Sécurité]
- securite-hausse-effectifs-police ★ : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.

[Agriculture]
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

[Transport]
- transport-autoroutes-concedees-v2 ★ : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.

[Énergie]
- energie-accelerer-eolien-terrestre ★ : L'implantation d'éoliennes terrestres doit être accélérée.
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 70) ===
- Proposition de loi n° 4022 pour une vraie loi climat (Assemblée nationale) : https://www.assemblee-nationale.fr/dyn/15/textes/l15b4022_proposition-loi.pdf
- Delphine Batho : « La décroissance est le seul projet politique réellement alternatif » (Reporterre, primaire écologiste 2021) : https://reporterre.net/Delphine-Batho-La-decroissance-est-le-seul-projet-politique-reellement-alternatif
- Proposition de loi n° 1842 visant à abroger la loi n° 2025-794 du 11 août 2025, dite loi Duplomb, à rendre définitive l’interdiction des néonicotinoïdes en France, à tenir compte du dernier état des connaissances scientifiques et à lutter contre la concurrence déloyale en matière de pesticides (Assemblée nationale) : https://www.assemblee-nationale.fr/dyn/17/textes/l17b1842_proposition-loi.pdf
- Commission d'enquête sur la perte de souveraineté et d'indépendance énergétique de la France, audition de Mme Delphine Batho, 9 février 2023 (compte rendu n° 42) : https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/ceindener/l16ceindener2223042_compte-rendu.pdf
- Delphine Batho : « Je ne multiplie pas les candidatures à gauche, je suis la seule candidate de l’écologie » (Reporterre) : https://reporterre.net/Delphine-Batho-Je-ne-multiplie-pas-les-candidatures-a-gauche-je-suis-la-seule-candidate-de-l-ecologie
- Proposition de résolution n° 2225 relative à l'utilisation des avoirs russes gelés au profit de l'effort de guerre et de la reconstruction de l'Ukraine (Assemblée nationale, cosignée par Mme Batho) : https://www.assemblee-nationale.fr/dyn/16/textes/l16b2225_proposition-resolution.pdf
- PPL n° 959 (article 11) : l'âge légal de départ à la retraite ne peut être fixé au-delà de 62 ans : https://www.assemblee-nationale.fr/dyn/16/textes/l16b0959_proposition-loi.pdf
- Scrutin n° 1624, liste nominative : PPL justice des mineurs délinquants et de leurs parents (CMP) : https://www.assemblee-nationale.fr/dyn/17/scrutins/1624#liste-nominative
- Proposition de loi n° 199 instaurant un moratoire sur la construction d’ouvrages de stockage de l’eau à usage d’irrigation agricole et réformant le code de l’environnement concernant l’usage de l’eau en agriculture (Assemblée nationale) : https://www.assemblee-nationale.fr/dyn/17/textes/l17b0199_proposition-loi.pdf
- La sécurité climatique et la paix (site de Delphine Batho) : https://delphinebatho.fr/priorites/la-securite-climatique-et-la-paix/
- Pour un État-Résilience, contribution au plan national d’adaptation au changement climatique (Génération Écologie) : https://www.generationecologie.fr/2024/12/27/pour-un-etat-resilience/
- La beauté pour vivre mieux (site de Delphine Batho) : https://delphinebatho.fr/priorites/la-beaute-pour-vivre-mieux/
```

### 5. François Asselineau — 50/88, 8 thème(s) prioritaire(s)

```text
PERSONNE : François Asselineau (Union populaire républicaine), candidat·e à la présidentielle 2027.
Couverture actuelle : 50 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (15 preuves à trouver au minimum) ===

[Santé] 0 sur 3 documentés, il manque 2 preuves parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Sécurité] 0 sur 3 documentés, il manque 2 preuves parmi :
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[Immigration] 2 sur 11 documentés, il manque 5 preuves parmi :
- immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
- immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[Fiscalité] 3 sur 7 documentés, il manque 2 preuves parmi :
- fiscalite-impot-fortune-retabli : Un impôt sur la fortune incluant les actifs financiers doit être rétabli.
- fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
- fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.

[Société] 2 sur 4 documentés, il manque 1 preuve parmi :
- societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.

[Justice] 3 sur 6 documentés, il manque 1 preuve parmi :
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

[Environnement] 2 sur 4 documentés, il manque 1 preuve parmi :
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[International]
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Économie]
- economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Numérique]
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.

[Travail]
- travail-retraite-62-ans ★ : L'âge légal de départ à la retraite doit être ramené à 62 ans.
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.

[Défense]
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Énergie]
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-plafond-annuel-admissions : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 21) ===
- Programme 2022 : « Notre programme de libération nationale pour 2022 » (UPR) : https://upr.fr/notre-programme/programme-2022
- Discours de rentrée 2026 de François Asselineau : la Libération nationale ! (UPR) : https://upr.fr/universites/discours-de-rentree-2026-de-francois-asselineau-la-liberation-nationale
- Réponse de François Asselineau au questionnaire de The Shift Project (PDF) : https://theshiftproject.org/app/uploads/2025/02/Reponse-de-Francois-ASSELINEAU-a-The-Shift-Project.pdf
- Programme 2017 : programme présidentiel de François Asselineau (UPR) : https://upr.fr/notre-programme/programme-2017
- François Asselineau : « Il faut donner plus de moyens aux enseignants-chercheurs » (EducPros, L'Étudiant) : https://www.letudiant.fr/educpros/entretiens/francois-asselineau-il-faut-donner-plus-de-moyens-aux-enseignants-chercheurs.html
- Le programme de François Asselineau pour les retraites (communiqué UPR) : https://upr.fr/communiques-de-presse/le-programme-de-francois-asselineau-pour-les-retraites/
- François Asselineau : « Je suis plus courageux que Mélenchon et Le Pen » (Sud Radio, Bercoff) : https://www.sudradio.fr/sud-radio/francois-asselineau-je-suis-plus-courageux-que-melenchon-et-le-pen-qui-sont-des-laches
- Lettre ouverte de François Asselineau à la Coordination rurale, « Propositions pour résoudre la crise agricole » (UPR) : https://www.upr.fr/wp-content/uploads/2026/01/Lettre_ouverte_d_Asselineau_aux_syndicats_agricoles.pdf
- Asselineau : « Sortir de l'UE et rester en bons termes avec nos voisins » (Sud Radio, Grand Matin week-end) : https://www.sudradio.fr/politique/asselineau-sortir-de-lue-et-rester-en-bons-termes-avec-nos-voisins
```

### 6. Édouard Philippe — 51/88, 9 thème(s) prioritaire(s)

```text
PERSONNE : Édouard Philippe (Horizons), candidat·e à la présidentielle 2027.
Couverture actuelle : 51 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (13 preuves à trouver au minimum) ===

[International] 1 sur 5 documentés, il manque 2 preuves parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Société] 1 sur 4 documentés, il manque 2 preuves parmi :
- societe-aide-active-a-mourir ★ : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-supprimer-senat : Le Sénat doit être supprimé.
- institutions-competences-retour-etat-v2 ★ : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.

[Immigration] 4 sur 11 documentés, il manque 3 preuves parmi :
- immigration-regularisation-metiers-tension ★ : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-titre-sejour-longue-duree ★ : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-regularisation-cinq-ans ★ : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[Démocratie] 2 sur 4 documentés, il manque 1 preuve parmi :
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
- democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

[Environnement] 2 sur 4 documentés, il manque 1 preuve parmi :
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.

[Transport] 2 sur 4 documentés, il manque 1 preuve parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.

[Énergie] 3 sur 6 documentés, il manque 1 preuve parmi :
- energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-participations-etat-industrie : L'État doit prendre des participations dans les entreprises industrielles jugées stratégiques.
- economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
- economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.

[Fiscalité]
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
- fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.

[Santé]
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Sécurité]
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.

[Numérique]
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Défense]
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Éducation]
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 50) ===
- Pour une France plus prospère (Avec Édouard 2027) : https://www.edouardphilippe.fr/priorites/pour-une-france-plus-prospere
- Pour une France plus sûre (Avec Édouard 2027) : https://www.edouardphilippe.fr/priorites/pour-une-france-plus-sure
- Discours d'Édouard Philippe lors de son grand meeting à l'Adidas Arena, 5 juillet 2026 (Horizons) : https://horizonsleparti.fr/discours-dedouard-philippe-lors-de-son-grand-meeting-a-ladidas-arena-5-juillet-2026/
- Pour une France plus conquérante (Avec Édouard 2027) : https://www.edouardphilippe.fr/priorites/pour-une-france-plus-conquerante
- Discours d'Édouard Philippe lors du Conseil national à Reims, 10 mai 2026 (Horizons) : https://horizonsleparti.fr/discours-dedouard-philippe-lors-du-conseil-national-a-reims-10-mai-2026/
- Pour une France plus attentive à ses enfants (Avec Édouard 2027) : https://www.edouardphilippe.fr/priorites/pour-une-france-plus-attentive-a-ses-enfants
- Programme : intelligence-artificielle (edouardphilippe.fr) : https://www.edouardphilippe.fr/programme/intelligence-artificielle
- Programme : ecole (edouardphilippe.fr) : https://www.edouardphilippe.fr/programme/ecole
- Programme Santé, version intégrale du 26 novembre 2026 (edouardphilippe.fr) : https://www.edouardphilippe.fr/programme/sante#version-integrale
- Programme : defense (edouardphilippe.fr) : https://www.edouardphilippe.fr/programme/defense
- Entretien franceinfo « Nos services publics », passage de Édouard Philippe (06:11:31–06:27:46) : https://www.youtube.com/watch?v=lxUYRSdmSQw&t=22291s
- Programme : immigration (edouardphilippe.fr) : https://www.edouardphilippe.fr/programme/immigration
```

### 7. Raphaël Glucksmann — 54/88, 8 thème(s) prioritaire(s)

```text
PERSONNE : Raphaël Glucksmann (Place publique), candidat·e à la présidentielle 2027.
Couverture actuelle : 54 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (12 preuves à trouver au minimum) ===

[Justice] 0 sur 6 documentés, il manque 4 preuves parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-courtes-peines-alternatives ★ : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
- justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
- justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Société] 1 sur 4 documentés, il manque 2 preuves parmi :
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-centres-sante-publics ★ : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-supprimer-senat : Le Sénat doit être supprimé.
- institutions-competences-retour-etat-v2 ★ : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.

[Environnement] 2 sur 4 documentés, il manque 1 preuve parmi :
- environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Transport] 2 sur 4 documentés, il manque 1 preuve parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.

[Immigration] 6 sur 11 documentés, il manque 1 preuve parmi :
- immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
- fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.
- fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-participations-etat-industrie ★ : L'État doit prendre des participations dans les entreprises industrielles jugées stratégiques.
- economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Sécurité]
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.

[Démocratie]
- democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Défense]
- defense-reduire-budget-armees ★ : Le budget des armées doit être réduit en proportion du PIB.

[Énergie]
- energie-nouveaux-reacteurs-au-dela-epr2 : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.

[Éducation]
- education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 45) ===
- Acte un, notre vision pour la France : les chantiers de Place publique (Place publique, PDF) : https://place-publique.eu/document/6J8wjk3EW8dBCLwKxa7J96/projet-placepublique-acte1.pdf
- Réveiller l'Europe : programme de la liste PS–Place publique conduite par Raphaël Glucksmann, européennes 2024 (PDF) : https://assets.nationbuilder.com/reveillerleurope/pages/176/attachments/original/1717408561/Re%CC%81veiller_l'Europe_PROGRAMME.pdf
- Révolution écologique : les premiers 100 jours pour sortir des énergies fossiles, livret programme partie 1 (glucks2027.fr, PDF) : https://glucks2027.fr/wp-content/uploads/2026/11/livret_progr_revolution_ecologique_2027.pdf
- Entretien franceinfo « Nos services publics », passage de Raphaël Glucksmann (02:20:34–02:31:09) : https://www.youtube.com/watch?v=lxUYRSdmSQw&t=8434s
- Quelle géopolitique pour la primaire socialiste ? (Le Grand Continent, entretien écrit, 6 octobre 2026) : https://legrandcontinent.eu/fr/2026/10/06/quelle-geopolitique-pour-la-primaire-socialiste/
- Présidentielle : Raphaël Glucksmann dévoile les premières lignes de son possible programme (LCP) : https://lcp.fr/actualites/presidentielle-raphael-glucksmann-devoile-les-premieres-lignes-de-son-possible-programme
- Franchises médicales : S. Lecornu envoie la facture du déficit aux malades (Place publique, communiqué) : https://place-publique.eu/posts/5alHI42mxxIp7GNFA9ImFX/franchises-medicales-s-lecornu-envoie-la-facture-du-deficit-aux-malades
- Présidentielle 2027 : Raphaël Glucksmann met 200 milliards sur la table (Public Sénat, plan des 100 premiers jours) : https://www.publicsenat.fr/actualites/politique/presidentielle-2027-raphael-glucksmann-met-200-milliards-sur-la-table-et-invite-le-senat-a-voter-en-faveur-dune-future-republique-ecologique
- Fiscalité, école, immigration : ce que propose Raphaël Glucksmann (Public Sénat) : https://www.publicsenat.fr/actualites/politique/fiscalite-ecole-immigration-ce-que-propose-raphael-glucksmann
- AI Act et reconnaissance faciale : la France interpelée par 45 eurodéputés (Next, 5 décembre 2023) : https://next.ink/118951/45-eurodeputes-france-interdire-reconnaissance-faciale-espace-public/
- Parlement européen, résultats des votes par appel nominal du 14 juin 2023 (extrait : AI Act, Am 220-223, 801/1, 227) : https://data.europarl.europa.eu/distribution/doc/PV-9-2023-06-14-RCV_fr.xml
- Présidentielle 2027 : « Je ne veux pas d'une société où les grands médias sont contrôlés par quelques oligarques », assure Raphaël Glucksmann (franceinfo, 12 novembre 2026) : https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-je-ne-veux-pas-d-une-societe-ou-les-grands-medias-sont-controles-par-quelques-oligarques-assure-raphael-glucksmann_8279636.html

À savoir : les documents collectifs de Place publique (« Acte I – Notre vision ») ont été écartés : il faut ses propres mots.
```

### 8. Juan Branco — 58/88, 6 thème(s) prioritaire(s)

```text
PERSONNE : Juan Branco (Les Ruches), candidat·e à la présidentielle 2027.
Couverture actuelle : 58 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (9 preuves à trouver au minimum) ===

[Sécurité] 0 sur 3 documentés, il manque 2 preuves parmi :
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[Société] 1 sur 4 documentés, il manque 2 preuves parmi :
- societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.

[Travail] 2 sur 6 documentés, il manque 2 preuves parmi :
- travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
- travail-retraite-au-dela-64-ans : L'âge légal de départ à la retraite doit être porté au-delà de 64 ans.
- travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.

[Numérique] 1 sur 3 documentés, il manque 1 preuve parmi :
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Justice] 3 sur 6 documentés, il manque 1 preuve parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
- fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[International]
- international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.

[Économie]
- economie-reduire-nombre-fonctionnaires ★ : Le nombre de fonctionnaires doit diminuer au cours du prochain quinquennat.

[Immigration]
- immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
- immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.

[Agriculture]
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

[Défense]
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Environnement]
- environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Énergie]
- energie-accelerer-eolien-terrestre ★ : L'implantation d'éoliennes terrestres doit être accélérée.
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.

[Éducation]
- education-postes-baisse-demographique ★ : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public ★ : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-plafond-annuel-admissions : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 8) ===
- La Voie : pour sauver le peuple français (« Le Projet » version 9, Les Ruches, PDF) : https://media.ruches.org/projet-1784217879253.pdf
- Le Projet 2027 : programme en 6 piliers (Les Ruches) : https://ruches.org/le-projet
- Abattre l'ennemi (Juan Branco, texte intégral en accès libre sur juan-branco.fr, PDF) : https://juan-branco.fr/wp-content/uploads/2022/01/ABATTRE_LENNEMI.pdf
- L'avocat Juan Branco candidat à la présidentielle (Sud Radio) : https://www.sudradio.fr/sud-radio/lavocat-juan-branco-candidat-a-la-presidentielle
- Entretien avec Juan Branco : « cela risque de très mal se finir » (Aurores, entretien pour Literatournaïa gazeta) : https://aurores.org/entretien-avec-juan-branco-cela-risque-de-tres-mal-se-finir/
```

### 9. Florian Philippot — 63/88, 6 thème(s) prioritaire(s)

```text
PERSONNE : Florian Philippot (Les Patriotes), candidat·e à la présidentielle 2027.
Couverture actuelle : 63 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (7 preuves à trouver au minimum) ===

[Environnement] 1 sur 4 documentés, il manque 2 preuves parmi :
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
- environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
- environnement-calendrier-logements-mal-isoles ★ : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.

[Numérique] 1 sur 3 documentés, il manque 1 preuve parmi :
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Éducation] 1 sur 3 documentés, il manque 1 preuve parmi :
- education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

[Fiscalité] 4 sur 7 documentés, il manque 1 preuve parmi :
- fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
- fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.
- fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.

[Immigration]
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[Sécurité]
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[Justice]
- justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.

[Travail]
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
- travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.

[Transport]
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Énergie]
- energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-plafond-annuel-admissions : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 26) ===
- Grandes orientations pour un projet patriote, édition 2026-2027 (Les Patriotes, PDF) : https://les-patriotes.fr/wp-content/uploads/2026/09/Projet-pour-la-France-2026-v2.pdf
- Libérons la France, projet présidentiel 2022 de Florian Philippot (PDF) : https://www.politique-animaux.fr/sites/www.politique-animaux.fr/fichiers/prises-de-positions/pieces-jointes/programme2022.pdf
- Charte des Patriotes (les-patriotes.fr) : https://les-patriotes.fr/notre-charte-des-patriotes/
- Entretien avec Florian Philippot (Entrevue) : https://entrevue.fr/interviews/entrevue-florian-philippot-depuis-le-debut-je-suis-pro-francais-et-pro-paix/
- Florian Philippot annonce sa candidature à l'Élysée (franceinfo) : https://www.franceinfo.fr/elections/presidentielle/presidentielle-2027-le-souverainiste-florian-philippot-annonce-sa-candidature-a-l-elysee_7993346.html
- Plan d'urgence énergétique en 8 points (les-patriotes.fr) : https://les-patriotes.fr/pour-ladoption-immediate-dun-plan-durgence-energetique-en-france-en-8-points/
- Florian Philippot, invité politique de franceinfo : https://www.franceinfo.fr/replay-magazine/franceinfo/l-invite-politique/il-vaut-mieux-etre-patrick-bruel-qu-un-gilet-jaune-deplore-florian-philippot-president-des-patriotes_8020166.html
- Levallois : Philippot appelle à « annuler la baisse du budget de l'armée » (Public Sénat) : https://www.publicsenat.fr/actualites/politique/levallois-philippot-appelle-a-annuler-la-baisse-du-budget-de-l-armee-76629
- Le rapport Spinetta « vise à tuer le service public ferroviaire », selon Florian Philippot (Public Sénat) : https://www.publicsenat.fr/actualites/politique/le-rapport-spinetta-vise-a-tuer-le-service-public-ferroviaire-selon-florian
- Florian Philippot : « quand nous ferons le Frexit, nous aurons de l'expérience » (Sud Radio) : https://www.sudradio.fr/societe/florian-philippot-quand-nous-ferons-le-frexit-nous-aurons-de-lexperience
- Prix des carburants : « On pourrait se priver de TVA sur l'essence », affirme Philippot (franceinfo, France 2) : https://www.franceinfo.fr/economie/automobile/diesel/prix-des-carburants-on-pourrait-se-priver-de-tva-sur-l-essence-affirme-philippot-les-patriotes_3433937.html
- Pécresse (LR) en faveur d'une augmentation du Smic net de 20 % (Public Sénat) : https://www.publicsenat.fr/actualites/politique/pecresse-lr-en-faveur-d-une-augmentation-du-smic-net-de-20-87354
```

### 10. Éric Zemmour — 63/88, 9 thème(s) prioritaire(s)

```text
PERSONNE : Éric Zemmour (Reconquête), candidat·e à la présidentielle 2027.
Couverture actuelle : 63 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (11 preuves à trouver au minimum) ===

[Sécurité] 0 sur 3 documentés, il manque 2 preuves parmi :
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[Démocratie] 1 sur 4 documentés, il manque 2 preuves parmi :
- democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
- democratie-champ-referendum-inchange ★ : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins ★ : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.

[Institutions] 1 sur 3 documentés, il manque 1 preuve parmi :
- institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
- institutions-supprimer-senat : Le Sénat doit être supprimé.

[Éducation] 1 sur 3 documentés, il manque 1 preuve parmi :
- education-postes-baisse-demographique ★ : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
- education-salaires-enseignants-15-pourcent : Le salaire de l'ensemble des enseignants doit augmenter d'au moins 15 % au cours du prochain quinquennat.

[Société] 2 sur 4 documentés, il manque 1 preuve parmi :
- societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Travail] 3 sur 6 documentés, il manque 1 preuve parmi :
- travail-durcir-indemnisation-chomage ★ : Les règles d'indemnisation du chômage doivent être durcies.
- travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.

[Défense] 2 sur 4 documentés, il manque 1 preuve parmi :
- defense-armes-ukraine : La France doit livrer davantage d'armes à l'Ukraine.
- defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.

[Transport] 2 sur 4 documentés, il manque 1 preuve parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[International]
- international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.

[Numérique]
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Agriculture]
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

[Environnement]
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 27) ===
- Pour que la France reste la France — Mon programme (Éric Zemmour, PDF hébergé par la FHF, ambitionsanté2022.fhf.fr) : https://xn--ambitionsant2022-mqb.fhf.fr/medias/ez-programme-2022-final6-compressed-623218e2a2ef4036050815.pdf
- Notre projet pour l'Europe des nations et de la civilisation — programme de Reconquête aux européennes 2024 (PDF hébergé par l'OJIM) : https://ojim.fr/wp-content/uploads/2024/06/Programme-Reconque%CC%82te-Europe%CC%81ennes-2024.pdf
- Nos priorités pour les Français (ericzemmour.fr, campagne 2027 ; page mise à jour, version consultée le 2026-11-14) : https://www.ericzemmour.fr/priorites#depenser-moins
- [Paroles de candidats] - Zemmour, le pourfendeur de la modernité qui parlait d'IA (Institut Montaigne) : https://www.institutmontaigne.org/expressions/paroles-de-candidats-zemmour-le-pourfendeur-de-la-modernite-qui-parlait-dia
- Éric Zemmour dans « La France en face » (CNews/Europe 1) : ce qu'il faut retenir (Europe 1, direct du 19 mai 2026) : https://www.europe1.fr/politique/en-direct-immigration-pouvoir-dachat-narcotrafic-ce-quil-faut-retenir-de-linterview-deric-zemmour-dans-la-france-en-face-936419
- Éric Zemmour sur CNews : « la chute du niveau scolaire me hante », passage sur l'école (06:12–16:59) : https://www.youtube.com/watch?v=Ax-VfNPXjKw&t=372s
- Présentation du programme Défense - Éric Zemmour 2022 (ericzemmour.fr, archive Wayback Machine) : https://web.archive.org/web/20220526163618/https://www.ericzemmour.fr/presentation-du-programme-defense
- Profession de foi d'Éric Zemmour, 1er tour de l'élection présidentielle du 10 avril 2022 (macommune.info) : https://www.macommune.info/wp-content/uploads/2022/04/candidat-12-eric-zemmour-declaration.pdf
- Priorités (ericzemmour.fr, campagne 2022) : https://www.ericzemmour.fr/priorites
- Zemmour confirme qu'il sera candidat, durcit encore son discours sur l'immigration (La Gazette France / AFP) : https://www.lagazettefrance.fr/article/zemmour-confirme-qu-il-sera-candidat-durcit-encore-son-discours-sur-l-immigration
- Éric Zemmour : « Je délierai les mains de l'État pour qu'il puisse enfin remplir son rôle » (Acteurs Publics, entretien Cercle de la réforme de l'État) : https://acteurspublics.fr/articles/eric-zemmour-je-delierai-les-mains-de-letat-pour-quil-puisse-enfin-remplir-son-role/
- Entretien franceinfo « Nos services publics », passage de Éric Zemmour (03:39:53–03:46:58) : https://www.youtube.com/watch?v=lxUYRSdmSQw&t=13193s
```

### 11. Bruno Retailleau — 64/88, 4 thème(s) prioritaire(s)

```text
PERSONNE : Bruno Retailleau (Les Républicains), candidat·e à la présidentielle 2027.
Couverture actuelle : 64 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (7 preuves à trouver au minimum) ===

[Transport] 0 sur 4 documentés, il manque 3 preuves parmi :
- transport-concurrence-ferroviaire ★ : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
- transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Santé] 0 sur 3 documentés, il manque 2 preuves parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Sécurité] 1 sur 3 documentés, il manque 1 preuve parmi :
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
- securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.

[International] 2 sur 5 documentés, il manque 1 preuve parmi :
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
- international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-participations-etat-industrie ★ : L'État doit prendre des participations dans les entreprises industrielles jugées stratégiques.
- economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
- economie-controle-rachats-etrangers ★ : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.

[Fiscalité]
- fiscalite-impot-fortune-retabli : Un impôt sur la fortune incluant les actifs financiers doit être rétabli.
- fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.

[Immigration]
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.

[Institutions]
- institutions-supprimer-senat : Le Sénat doit être supprimé.

[Démocratie]
- democratie-referendum-reserve-elus-v2 ★ : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.

[Numérique]
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Agriculture]
- agriculture-prix-plancher-agricoles ★ : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

[Travail]
- travail-smic-au-dela-inflation ★ : Le SMIC doit être augmenté au-delà de l'inflation.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib : Le budget des armées doit atteindre 3 % du PIB.
- economie-edf-entierement-publique : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 99) ===
- Nos propositions pour la France : produire plus pour vivre mieux (Les Républicains, PDF) : https://republicains.fr/wp-content/uploads/2026/02/LR_Produire_Plus_LIVRET.pdf
- Nos propositions pour la France : éducation (Les Républicains, PDF) : https://republicains.fr/wp-content/uploads/2026/09/LR_Ecole_vF.pdf
- « En France, la seule cour suprême, c'est le peuple. Je lui donnerai le dernier mot » (entretien au Figaro, Les Républicains) : https://republicains.fr/actualites/2026/09/02/en-france-la-seule-cour-supreme-cest-le-peuple-je-lui-donnerai-le-dernier-mot/
- Nos propositions pour la France : réarmer notre agriculture (Les Républicains, PDF) : https://republicains.fr/wp-content/uploads/2026/03/LR_Agriculture.pdf
- Nos propositions pour la France : logement (Les Républicains, PDF) : https://republicains.fr/wp-content/uploads/2026/05/LR_Logement.pdf
- PPL constitutionnelle relative à la souveraineté de la France, à la nationalité, à l'immigration et à l'asile (Sénat, B. Retailleau) : https://www.senat.fr/leg/ppl22-646.html
- PPL pour reprendre le contrôle de la politique d'immigration, d'intégration et d'asile (Sénat, B. Retailleau) : https://www.senat.fr/leg/ppl22-677.html
- Retailleau : ma candidature ira jusqu'au bout (republicains.fr) : https://republicains.fr/actualites/2026/05/31/ma-candidature-ira-jusquau-bout/
- Nos propositions pour la France : travail gagnant (Les Républicains, PDF) : https://republicains.fr/wp-content/uploads/2026/01/51705_LesRepublicains_Brochures_A5-40P_DEF.pdf
- Retailleau : face au réchauffement climatique, adapter la France plutôt que punir (republicains.fr) : https://republicains.fr/actualites/2026/08/09/face-au-rechauffement-climatique-adapter-la-france-plutot-que-punir/
- Retailleau : je serai la surprise de cette élection (republicains.fr) : https://republicains.fr/actualites/2026/07/01/je-serai-la-surprise-de-cette-election/
- Retailleau : les pressions ne marchent pas avec moi (republicains.fr) : https://republicains.fr/actualites/2026/09/12/les-pressions-ne-marchent-pas-avec-moi-rien-ne-marretera/
```

### 12. Gabriel Attal — 65/88, 5 thème(s) prioritaire(s)

```text
PERSONNE : Gabriel Attal (Renaissance), candidat·e à la présidentielle 2027.
Couverture actuelle : 65 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (6 preuves à trouver au minimum) ===

[Transport] 1 sur 4 documentés, il manque 2 preuves parmi :
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
- transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[International] 2 sur 5 documentés, il manque 1 preuve parmi :
- international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
- international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.

[Société] 2 sur 4 documentés, il manque 1 preuve parmi :
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Démocratie] 2 sur 4 documentés, il manque 1 preuve parmi :
- democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
- democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.

[Immigration] 6 sur 11 documentés, il manque 1 preuve parmi :
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
- immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
- immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
- economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.

[Santé]
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Sécurité]
- securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.

[Institutions]
- institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.

[Travail]
- travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.

[Environnement]
- environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.

[Éducation]
- education-salaires-enseignants-15-pourcent : Le salaire de l'ensemble des enseignants doit augmenter d'au moins 15 % au cours du prochain quinquennat.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public : L'audiovisuel public doit être privatisé.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- institutions-autonomie-fiscale-collectivites : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 73) ===
- Pour une nouvelle donne économique et climatique (Renaissance, conventions thématiques, PDF) : https://doc.parti.re/Conventions-thematiques_Nouvelle-donne.pdf
- Une République ferme, une France apaisée (Renaissance, conventions thématiques, PDF) : https://doc.parti.re/conventions/Restitution-Regalien-Une-Republique-ferme-une-France-apaisee.pdf
- Mes chantiers capitaux : frontières (attalpresident.fr) : https://attalpresident.fr/programme/frontieres
- Gabriel Attal en meeting à Lyon : un pacte pour la jeunesse (attalpresident.fr) : https://attalpresident.fr/actualites/gabriel-attal-en-meeting-a-lyon-un-pacte-pour-la-jeunesse
- Gabriel Attal présente sa vision économique pour libérer, innover et renforcer l'indépendance de la France (attalpresident.fr) : https://attalpresident.fr/actualites/gabriel-attal-vision-economique-liberer-innover-independance-france
- Entretien franceinfo « Nos services publics », passage de Gabriel Attal (00:18:18–00:36:23) : https://www.youtube.com/watch?v=lxUYRSdmSQw&t=1098s
- Mes chantiers capitaux : travail et salaires (attalpresident.fr) : https://attalpresident.fr/programme/travail-salaires
- Mes chantiers capitaux : éducation (attalpresident.fr) : https://attalpresident.fr/programme/education
- Gabriel Attal : son plan pour les finances publiques (attalpresident.fr) : https://attalpresident.fr/actualites/gabriel-attal-lettre-aux-francais-plan-finances-publiques
- Mesure : des prix planchers indexés sur les coûts de production (attalpresident.fr) : https://attalpresident.fr/programme/mesures/prix-planchers-agricoles
- Mesure : aucune hausse d'impôts pendant 5 ans (attalpresident.fr) : https://attalpresident.fr/programme/mesures/aucune-hausse-impots
- Déclaration de politique générale du Premier ministre, compte rendu de la deuxième séance du 30 janvier 2024 (Assemblée nationale) : https://www.assemblee-nationale.fr/dyn/16/comptes-rendus/seance/session-ordinaire-de-2023-2024/deuxieme-seance-du-mardi-30-janvier-2024
```

### 13. David Lisnard — 66/88, 4 thème(s) prioritaire(s)

```text
PERSONNE : David Lisnard (Nouvelle Énergie), candidat·e à la présidentielle 2027.
Couverture actuelle : 66 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (6 preuves à trouver au minimum) ===

[Transport] 0 sur 4 documentés, il manque 3 preuves parmi :
- transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
- transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
- transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Société] 2 sur 4 documentés, il manque 1 preuve parmi :
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-pesticides-moitie-2030 ★ : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[International]
- international-quitter-commandement-otan ★ : La France doit quitter le commandement intégré de l'OTAN.

[Économie]
- economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
- economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.

[Immigration]
- immigration-visas-professions-qualifiees-v2 ★ : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.

[Sécurité]
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.

[Institutions]
- institutions-proportionnelle-legislatives ★ : Les députés doivent être élus au scrutin proportionnel.

[Numérique]
- numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.

[Travail]
- travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.

[Défense]
- defense-armes-ukraine ★ : La France doit livrer davantage d'armes à l'Ukraine.

[Environnement]
- environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.

[Énergie]
- energie-suspendre-nouvelles-eoliennes ★ : L'installation de nouvelles éoliennes doit être suspendue.

[Éducation]
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- economie-edf-entierement-publique : EDF doit rester une entreprise entièrement détenue par l'État.
- economie-privatiser-audiovisuel-public ★ : L'audiovisuel public doit être privatisé.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- immigration-vote-local-etrangers-v2 : Les étrangers non ressortissants de l'Union européenne résidant en France depuis plusieurs années doivent pouvoir voter aux élections locales.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- numerique-assouplir-regles-ia ★ : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 46) ===
- Programme 2027, axe 2 : « Réussir une nouvelle ambition française » (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/reussir-une-nouvelle-ambition-francaise/
- Discours de David Lisnard à Bayeux, 17 juin 2026 (Nouvelle Énergie, PDF) : https://nouvelle-energie-media-prod.s3.fr-par.scw.cloud/media/legacy/2026/06/Discours-de-David-Lisnard-a-Bayeux-17062026.pdf
- Programme 2027 : immigration (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/immigration/
- Programme 2027, axe 3 : « Générer un renouveau civique » (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/generer-un-renouveau-civique/
- Le livre noir de la bureaucratie (Nouvelle Énergie, PDF) : https://www.unenouvelleenergie.fr/api/media/file/Nouvelle_energie_Livre_noir_pages_20_24_inversees.pdf
- Programme 2027, axe 1 : « Être maître de notre destin » (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/etre-maitre-de-notre-destin/
- Programme 2027 : sécurité (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/securite/
- Programme 2027 : Éducation (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/education/
- David Lisnard : « la réindustrialisation est une priorité nationale » (La Lettre du Made in France, 7 mai 2026, fac-similé Institut Molinari) : https://www.institutmolinari.org/wp-content/uploads/2026/05/2026-05-07-LA-LETTRE-DU-MADE-IN-FRANCE.pdf
- Dissuasion nucléaire : ce que le discours du président de la République dit et ce qu'il ne dit pas (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/dissuasion-nucleaire-ce-que-le-discours-du-president-de-la-republique-dit-et-ce-quil-ne-dit-pas/
- Programme 2027 : agriculture (Nouvelle Énergie) : https://www.unenouvelleenergie.fr/notre-programme/agriculture/
- Livret Santé (Nouvelle Énergie, PDF) : https://nouvelle-energie-media-prod.s3.fr-par.scw.cloud/media/legacy/2026/05/Livret-Sante-Nouvelle-Energie.pdf
```

### 14. Fabien Roussel — 73/88, 3 thème(s) prioritaire(s)

```text
PERSONNE : Fabien Roussel (Parti communiste français), candidat·e à la présidentielle 2027.
Couverture actuelle : 73 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (3 preuves à trouver au minimum) ===

[Société] 2 sur 4 documentés, il manque 1 preuve parmi :
- societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
- societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.

[Justice] 3 sur 6 documentés, il manque 1 preuve parmi :
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Environnement] 2 sur 4 documentés, il manque 1 preuve parmi :
- environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
- environnement-calendrier-logements-mal-isoles ★ : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
- economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.
- economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.

[Fiscalité]
- fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
- fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.

[Institutions]
- institutions-supprimer-senat : Le Sénat doit être supprimé.

[Numérique]
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.

[Agriculture]
- agriculture-retenues-eau-irrigation ★ : La construction de retenues d'eau pour l'irrigation doit être facilitée.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- education-groupes-de-niveau-college : Au collège, les élèves doivent être répartis en groupes de niveau en français et en mathématiques.
- education-uniforme-obligatoire ★ : Le port d'un uniforme doit être obligatoire à l'école primaire et au collège.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- institutions-autonomie-fiscale-collectivites ★ : Les collectivités locales doivent disposer d'une plus grande autonomie fiscale.
- justice-majorite-penale-16-ans : La majorité pénale doit être abaissée à 16 ans.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 57) ===
- CommunisteS n° 1095, 40e congrès du PCF : discours de clôture et base commune (PCF, PDF) : https://assets.nationbuilder.com/pcf/pages/42499/attachments/original/1784128307/document_1095_CommunisteS_40e_Congre%CC%80s.pdf
- Programme présidentielle 2022 « La France des Jours heureux » (Fabien Roussel, livre, PDF) : https://xn--ambitionsant2022-mqb.fhf.fr/medias/exe-la-france-des-jours-heureux-livre-stc-compressed-6232177c5af32228446743.pdf
- Cahiers thématiques des Jours heureux : Mobilités (PCF, PDF) : https://assets.nationbuilder.com/pcf/pages/27285/attachments/original/1739350461/document_-_cahier_mobilite_ppp.pdf?1739350461
- Plan « Jeunesse 2027-2032 » (fabienroussel2027.fr, PDF) : https://assets.nationbuilder.com/pcf/pages/44609/attachments/original/1791282014/Plan_Jeunesse_2027-2032.pdf?1791282014
- Introduction de Fabien Roussel : « Une nouvelle industrialisation pour la France » (PCF, PDF) : https://assets.nationbuilder.com/pcf/pages/30221/attachments/original/1747822112/Intro_FR_nouvelleind_170525.pdf
- Programme agricole présidentielle 2022 « Pacte agricole d'avenir » (Fabien Roussel, PDF) : https://assets.nationbuilder.com/fabienroussel2022/pages/658/attachments/original/1647619657/prog_agriculture.pdf?1647619657
- Entretien franceinfo « Nos services publics », passage de Fabien Roussel (01:29:24–01:39:00) : https://www.youtube.com/watch?v=lxUYRSdmSQw&t=5364s
- Document PCF « Énergie » en 4 pages (PCF, PDF, commission énergie) : https://assets.nationbuilder.com/pcf/pages/26494/attachments/original/1737022702/document_-_4p_e%CC%81nergie.pdf
- Cahiers thématiques des Jours heureux : Sécurité sociale (PCF, PDF) : https://assets.nationbuilder.com/pcf/pages/33060/attachments/original/1758719782/document_-_cahier_se%CC%81cu_v2.pdf?1758719782
- Entretien de Fabien Roussel dans L'Humanité (repris par PCF 66) : https://po.pcf.fr/40e-congres/presidentielle-2027-si-nous-sommes-candidats-nous-devons-aller-jusquau-bout-estime-fabien-roussel-lhumanite/
- Meeting de Marseille, discours de Fabien Roussel (23 novembre 2025, texte publié par le PCF) : https://www.pcf.fr/meeting_marseille_231125_discours_fr
- Fabien Roussel demande à Emmanuel Macron de « bloquer les prix de l'électricité et du gaz » (Public Sénat) : https://www.publicsenat.fr/actualites/politique/fabien-roussel-demande-a-emmanuel-macron-de-bloquer-les-prix-de-l-electricite-et
```

### 15. Nicolas Dupont-Aignan — 74/88, 2 thème(s) prioritaire(s)

```text
PERSONNE : Nicolas Dupont-Aignan (Debout la France), candidat·e à la présidentielle 2027.
Couverture actuelle : 74 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (2 preuves à trouver au minimum) ===

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

[Agriculture] 2 sur 4 documentés, il manque 1 preuve parmi :
- agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
- agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[International]
- international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.

[Économie]
- economie-reduire-nombre-fonctionnaires : Le nombre de fonctionnaires doit diminuer au cours du prochain quinquennat.

[Fiscalité]
- fiscalite-reduire-allegements-cotisations ★ : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.

[Immigration]
- immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.

[Justice]
- justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.

[Numérique]
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.

[Travail]
- travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.

[Environnement]
- environnement-taxe-carbone-importations ★ : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.

[Transport]
- transport-subventionner-fret-ferroviaire ★ : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

[Éducation]
- education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- education-revalorisation-identique-pour-tous ★ : La revalorisation du salaire des enseignants doit prendre la forme d'une hausse générale plutôt que de primes liées au mérite ou aux missions.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 61) ===
- Projet : économie, texte intégral avec les 30 mesures (Debout la France, API du site) : https://www.debout-la-france.fr/wp-json/wp/v2/dt_portfolio/54514
- Projet : refonder et moraliser notre démocratie, texte intégral avec les 15 mesures (Debout la France, API du site) : https://www.debout-la-france.fr/wp-json/wp/v2/dt_portfolio/54518
- Projet : défense nationale (Debout la France) : https://www.debout-la-france.fr/projet/defense/
- Projet : équilibre du territoire (Debout la France) : https://www.debout-la-france.fr/projet/equilibre-territoire-monde-rural/
- Projet : immigration et assimilation, texte intégral avec les 27 mesures (Debout la France, API du site) : https://www.debout-la-france.fr/wp-json/wp/v2/dt_portfolio/54498
- Projet : éducation (Debout la France) : https://www.debout-la-france.fr/projet/instruction-publique/
- Projet : santé (Debout la France) : https://www.debout-la-france.fr/projet/sante/
- Projet : sécurité, texte intégral avec les 30 mesures (Debout la France, API du site) : https://www.debout-la-france.fr/wp-json/wp/v2/dt_portfolio/65935
- Projet : automobilistes et motards (Debout la France) : https://www.debout-la-france.fr/projet/transport-automobilistes/
- Projet : justice (Debout la France) : https://www.debout-la-france.fr/projet/justice/
- Projet : affaires européennes (Debout la France) : https://www.debout-la-france.fr/projet/affaires-europeennes/
- Projet : affaires européennes, texte intégral avec les mesures (Debout la France, API du site) : https://www.debout-la-france.fr/wp-json/wp/v2/dt_portfolio/52497
```

### 16. Jean-Luc Mélenchon — 75/88, 1 thème(s) prioritaire(s)

```text
PERSONNE : Jean-Luc Mélenchon (La France insoumise), candidat·e à la présidentielle 2027.
Couverture actuelle : 75 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (2 preuves à trouver au minimum) ===

[Défense] 1 sur 4 documentés, il manque 2 preuves parmi :
- defense-armes-ukraine : La France doit livrer davantage d'armes à l'Ukraine.
- defense-renoncer-modernisation-dissuasion ★ : La France doit renoncer à moderniser sa dissuasion nucléaire.
- defense-reduire-budget-armees : Le budget des armées doit être réduit en proportion du PIB.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Société]
- societe-instruction-famille-autorisation ★ : L'instruction en famille doit rester soumise à une autorisation préalable.

[Fiscalité]
- fiscalite-baisse-impot-societes ★ : Le taux de l'impôt sur les sociétés doit être abaissé.

[Immigration]
- immigration-regroupement-familial-ressources ★ : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
- immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
- immigration-asile-examen-hors-europe-v2 ★ : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
- immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.

[Justice]
- justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
- justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.

[Numérique]
- numerique-reseaux-sociaux-moins-15-ans ★ : L'accès aux réseaux sociaux doit être interdit aux moins de 15 ans.

[Énergie]
- energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- democratie-referendum-politique-immigration : Un référendum sur la politique d'immigration doit être organisé.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- immigration-denoncer-accord-franco-algerien-1968 ★ : La France doit dénoncer l'accord franco-algérien de 1968 sur la circulation, l'emploi et le séjour des ressortissants algériens.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 71) ===
- L'Avenir en commun 2027 : Chapitre 3 : Les grands chantiers de la bifurcation écologique (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/pour-une-bifurcation-ecologique-et-sociale/chapitre3
- L'Avenir en commun 2027 : Chapitre 1 : À chacun selon ses besoins (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/mettre-en-securite-sociale/chapitre1
- L'Avenir en commun 2027 : Chapitre 1 : Le pouvoir au peuple (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/fonder-la-6e-republique/chapitre1
- L'Avenir en commun 2027 : Chapitre 2 : Élever le niveau d’éducation et de savoirs (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/le-gout-du-futur-aux-nouvelles-frontieres-de-l-humanite/chapitre2
- L'Avenir en commun 2027 : Chapitre 2 : Libertés publiques et sûreté (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/fonder-la-6e-republique/chapitre2
- Comment nous allons remettre de l'ordre dans les comptes publics (melenchon2027.fr, PDF) : https://melenchon2027.fr/wp-content/uploads/2026/10/Comment-nous-allons-remettre-de-l-ordre-dans-les-comptes-publics.pdf
- L'Avenir en commun 2027 : Chapitre 2 : Partager les richesses (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/une-economie-au-service-des-besoins/chapitre2
- L'Avenir en commun 2027 : Chapitre 4 : Faire de la santé un enjeu global (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/le-gout-du-futur-aux-nouvelles-frontieres-de-l-humanite/chapitre4
- L'Avenir en commun 2027 : Chapitre 1 : Les nouveaux droits de l’espèce : protéger les biens communs (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/le-gout-du-futur-aux-nouvelles-frontieres-de-l-humanite/chapitre1
- L'Avenir en commun 2027, chapitre : se libérer du libéralisme en Europe (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/un-monde-ordonne/chapitre1
- L'Avenir en commun 2027 : Chapitre 2 : Une République de l’égalité réelle et des droits nouveaux (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/mettre-en-securite-sociale/chapitre2
- L'Avenir en commun 2027 : Chapitre 7 : Démocratiser la révolution numérique (melenchon2027.fr) : https://melenchon2027.fr/programme/livre/le-gout-du-futur-aux-nouvelles-frontieres-de-l-humanite/chapitre7
```

### 17. Marine Le Pen — 83/88, 1 thème(s) prioritaire(s)

```text
PERSONNE : Marine Le Pen (Rassemblement national), candidat·e à la présidentielle 2027.
Couverture actuelle : 83 énoncés documentés sur 88.

=== 1. THÈMES PRIORITAIRES (1 preuves à trouver au minimum) ===

[Santé] 1 sur 3 documentés, il manque 1 preuve parmi :
- sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
- sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.

=== 2. AUTRES ÉNONCÉS MANQUANTS (thèmes déjà au minimum) ===

[Économie]
- economie-reduire-nombre-fonctionnaires ★ : Le nombre de fonctionnaires doit diminuer au cours du prochain quinquennat.

[Sécurité]
- securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.

[Transport]
- transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.

=== 3. BONUS (une seule preuve suffit à rendre la question utilisable) ===
- defense-budget-armees-3-pib ★ : Le budget des armées doit atteindre 3 % du PIB.
- economie-edf-entierement-publique ★ : EDF doit rester une entreprise entièrement détenue par l'État.
- fiscalite-baisse-cotisations-salaries ★ : Les cotisations sociales payées par les salariés doivent baisser.
- immigration-voies-legales-travail-ue : L'Union européenne doit ouvrir davantage de voies d'immigration légale pour le travail.
- immigration-plafond-annuel-admissions ★ : Le Parlement doit fixer chaque année un plafond du nombre d'étrangers admis au séjour.
- numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
- sante-production-publique-medicaments : Les médicaments essentiels doivent être produits par un établissement public lorsque l'offre privée fait défaut.

=== SOURCES DÉJÀ EXPLOITÉES (les principales, sur 72) ===
- M la France : mon programme présidentiel (mlafrance.fr, campagne 2022, PDF) : https://mlafrance.fr/pdfs/manifeste-m-la-france-programme-presidentiel.pdf
- 22 mesures pour 2022 (mlafrance.fr, PDF) : https://mlafrance.fr/pdfs/22-mesures-pour-2022.pdf
- Programme du Rassemblement national pour les législatives 2024 (rassemblementnational.fr, PDF) : https://rassemblementnational.fr/documents/20240625-programme.pdf
- Livret entreprise : projet de Marine Le Pen mis à jour (rassemblementnational.fr, PDF) : https://rassemblementnational.fr/documents/WEB-GRN-LIVRET-ENTREPRISE.pdf
- Contre-budget 2026 du groupe Rassemblement national (rassemblementnational.fr, PDF) : https://rassemblementnational.fr/documents/GRN-CONTRE-BUDGET-2026.pdf
- Entre défense du pouvoir d'achat et séduction des entreprises, Marine Le Pen entretient une ligne parfois difficile à concilier (franceinfo) : https://www.franceinfo.fr/replay-radio/le-decryptage-eco/entre-defense-du-pouvoir-d-achat-et-seduction-des-entreprises-marine-le-pen-entretient-une-ligne-parfois-difficile-a-concilier_8065598.html
- Livret numérique, projet présidentiel (mlafrance.fr, campagne 2022, PDF) : https://mlafrance.fr/pdfs/projet-le-numerique.pdf
- Contre-budget 2025 du groupe Rassemblement national (rassemblementnational.fr, PDF) : https://rassemblementnational.fr/documents/GRN-CONTRE-BUDGET-2025.pdf
- Livret agriculture, projet présidentiel (mlafrance.fr, campagne 2022, PDF) : https://mlafrance.fr/pdfs/projet-l-agriculture.pdf
- Livret écologie, projet présidentiel (mlafrance.fr, campagne 2022, PDF) : https://mlafrance.fr/pdfs/projet-lecologie.pdf
- Ma vision pour l'Europe : déclaration de Marine Le Pen (mlafrance.fr, dossier de presse, PDF) : https://mlafrance.fr/pdfs/tracts-presidence-francaise-ue.pdf
- Livret contrôle de l'immigration, projet présidentiel (mlafrance.fr, campagne 2022, PDF) : https://mlafrance.fr/pdfs/projet-controle-de-limmigration.pdf
```
