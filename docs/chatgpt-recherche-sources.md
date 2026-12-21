# Recherche de sources avec ChatGPT : prompt et questions à couvrir

Généré le 2026-12-20 depuis la version 6 publiée (87 questions actives). Pour chaque candidat : copier le **prompt commun**, puis coller la section du candidat (sa liste de questions sans position sourcée). Rapporter les réponses à l'agent, qui vérifie chaque citation dans la source avant tout enregistrement.

## Prompt commun (à coller en premier)

```text
Tu es un assistant de recherche documentaire sur la présidentielle française de 2027. Je construis un comparateur public de positions de candidats. Je ne te demande PAS de juger, de scorer ni de résumer des programmes : je te demande de TROUVER DES SOURCES VÉRIFIABLES qui montrent ce que la personne a elle-même dit ou fait sur des énoncés précis.

Règles strictes :
1. Position personnelle uniquement : une déclaration, un écrit, un vote ou un acte de la personne elle-même. Pas la ligne de son parti, pas l'opinion d'un proche, pas le jugement d'un journaliste, pas une extrapolation. Une proposition portée en son nom dans un livre, un programme de candidature, un projet de loi ou un amendement qu'elle signe ou cosigne compte.
2. Sources primaires d'abord : ses livres et programmes, discours et tribunes signées, interviews intégrales (vidéo ou transcription), comptes officiels, Journal officiel, comptes rendus de séance, scrutins publics, sites institutionnels. Presse (Le Monde, Le Figaro, Les Echos, Libération, AFP, etc.) seulement quand elle cite ou rapporte directement ses propos, avec le lien.
3. Pour chaque énoncé, donne au plus 2 sources, les plus directes et les plus récentes. Si tu ne trouves rien de solide, écris exactement « AUCUNE SOURCE SOLIDE TROUVÉE » : c'est une réponse acceptable et préférable à une source approximative.
4. N'invente jamais une citation, une date ou une URL. Chaque URL doit être celle d'une page que tu as réellement consultée. Si tu cites de mémoire, dis-le et ne donne pas d'URL. Une citation entre guillemets doit être copiée mot pour mot depuis la source, sans reformulation ni traduction ; sinon marque « PARAPHRASE ».
5. Donne la date de la déclaration (JJ/MM/AAAA) et non la date de consultation. Privilégie 2022-2026 ; signale les propos antérieurs à 2022 et les revirements connus (« a changé de position le … »).
6. Ne choisis pas à ma place si la personne est « pour » ou « contre » quand la source est ambiguë : décris ce que dit la source et marque « AMBIGU ».
7. Si tu trouves une source qui contredit une autre, donne les deux.

Format de réponse, un bloc par énoncé, dans l'ordre de la liste, avec l'identifiant fourni :

ID : <identifiant>
Énoncé : <texte>
Résultat : TROUVÉ | AMBIGU | AUCUNE SOURCE SOLIDE TROUVÉE
Sens apparent : plutôt d'accord | plutôt pas d'accord | nuancé | non déterminable
Citation exacte : « … » (ou PARAPHRASE : …)
Auteur de la parole : la personne elle-même | cosignature | autre (préciser)
Type de source : livre/programme | discours | interview | tribune | vote/amendement | réseau social officiel | presse (rapportant ses propos)
Date : JJ/MM/AAAA
URL : …
Confiance : élevée | moyenne | faible, avec une phrase de justification

Commence par me confirmer que tu as compris les règles, puis attends la liste de la personne.
```

## Sections par candidat (à coller après le prompt commun)


### Raphaël Glucksmann (Place publique) — 39 questions sans position sourcée sur 87

```text
Personne : Raphaël Glucksmann, Place publique, candidat déclaré à la présidentielle 2027.
Pour chacun des 39 énoncés suivants, cherche ce que Raphaël Glucksmann a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
[Société]
2. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
3. ID societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
[Économie]
4. ID economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
5. ID economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
6. ID economie-participations-etat-industrie : L'État doit prendre des participations dans les entreprises industrielles jugées stratégiques.
7. ID economie-reduire-nombre-fonctionnaires : Le nombre de fonctionnaires doit diminuer au cours du prochain quinquennat.
8. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
9. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
10. ID fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.
11. ID fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.
12. ID fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
[Immigration]
13. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
14. ID immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.
15. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
16. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
17. ID immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
[Santé]
18. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
19. ID sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
[Sécurité]
20. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
[Justice]
21. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
22. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
23. ID justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
24. ID justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
25. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
26. ID justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
[Institutions]
27. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
28. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
29. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
[Numérique]
30. ID numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
[Travail]
31. ID travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.
[Défense]
32. ID defense-reduire-budget-armees : Le budget des armées doit être réduit en proportion du PIB.
[Environnement]
33. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
34. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
[Transport]
35. ID transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
36. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
[Énergie]
37. ID energie-nouveaux-reacteurs-au-dela-epr2 : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
38. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
[Éducation]
39. ID education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.
```

### Gabriel Attal (Renaissance) — 39 questions sans position sourcée sur 87

```text
Personne : Gabriel Attal, Renaissance, candidat déclaré à la présidentielle 2027.
Pour chacun des 39 énoncés suivants, cherche ce que Gabriel Attal a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
2. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
3. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
4. ID international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
5. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
6. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
[Économie]
7. ID economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.
8. ID economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
[Fiscalité]
9. ID fiscalite-impot-fortune-retabli : Un impôt sur la fortune incluant les actifs financiers doit être rétabli.
10. ID fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.
11. ID fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
[Immigration]
12. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
13. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
14. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
15. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
16. ID immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
17. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
[Santé]
18. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
19. ID sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
20. ID sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
[Sécurité]
21. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
22. ID securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
[Institutions]
23. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
24. ID institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
25. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
26. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
27. ID democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
28. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Agriculture]
29. ID agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.
[Travail]
30. ID travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
31. ID travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.
[Environnement]
32. ID environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
33. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
[Transport]
34. ID transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
35. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
36. ID transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.
37. ID transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.
[Énergie]
38. ID energie-reduire-part-nucleaire : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
[Éducation]
39. ID education-salaires-enseignants-15-pourcent : Le salaire de l'ensemble des enseignants doit augmenter d'au moins 15 % au cours du prochain quinquennat.
```

### Dominique de Villepin (La France humaniste) — 52 questions sans position sourcée sur 87

```text
Personne : Dominique de Villepin, La France humaniste, candidat déclaré à la présidentielle 2027.
Pour chacun des 52 énoncés suivants, cherche ce que Dominique de Villepin a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
2. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
3. ID international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
4. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
5. ID societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
6. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
7. ID societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
[Économie]
8. ID economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
9. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
10. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
11. ID fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
12. ID fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
[Immigration]
13. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
14. ID immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.
15. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
16. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
17. ID immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
18. ID immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
19. ID immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
20. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
21. ID immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
[Santé]
22. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
23. ID sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
24. ID sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
[Sécurité]
25. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
26. ID securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
[Justice]
27. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
28. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
29. ID justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
30. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
31. ID justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
[Institutions]
32. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
33. ID institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
34. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
35. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Numérique]
36. ID numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
[Agriculture]
37. ID agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
38. ID agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.
[Travail]
39. ID travail-durcir-indemnisation-chomage : Les règles d'indemnisation du chômage doivent être durcies.
40. ID travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
41. ID travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
[Environnement]
42. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
43. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
[Transport]
44. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
45. ID transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.
[Énergie]
46. ID energie-nouveaux-reacteurs-au-dela-epr2 : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
47. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
48. ID energie-reduire-part-nucleaire : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
49. ID energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.
50. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
[Éducation]
51. ID education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
52. ID education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.
```

### Delphine Batho (Génération Écologie) — 54 questions sans position sourcée sur 87

```text
Personne : Delphine Batho, Génération Écologie, candidat déclaré à la présidentielle 2027.
Pour chacun des 54 énoncés suivants, cherche ce que Delphine Batho a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
2. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
3. ID international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
4. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
5. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
6. ID societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
[Économie]
7. ID economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
8. ID economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
9. ID economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
10. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
11. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
12. ID fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.
13. ID fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
[Immigration]
14. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
15. ID immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.
16. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
17. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
18. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
19. ID immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
20. ID immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
21. ID immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
22. ID immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
23. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
24. ID immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
[Santé]
25. ID sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
[Sécurité]
26. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
27. ID securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.
[Justice]
28. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
29. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
30. ID justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
31. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
32. ID justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
[Institutions]
33. ID institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
34. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
35. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
36. ID democratie-referendum-exceptionnel : Le recours au référendum doit rester exceptionnel.
37. ID democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
38. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Numérique]
39. ID numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
40. ID numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
[Agriculture]
41. ID agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.
[Travail]
42. ID travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
43. ID travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
44. ID travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.
45. ID travail-smic-au-dela-inflation : Le SMIC doit être augmenté au-delà de l'inflation.
[Défense]
46. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
47. ID defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
[Transport]
48. ID transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
49. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
[Énergie]
50. ID energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
51. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
52. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
[Éducation]
53. ID education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
54. ID education-salaires-enseignants-15-pourcent : Le salaire de l'ensemble des enseignants doit augmenter d'au moins 15 % au cours du prochain quinquennat.
```

### Anasse Kazib (Révolution permanente) — 50 questions sans position sourcée sur 87

```text
Personne : Anasse Kazib, Révolution permanente, candidat déclaré à la présidentielle 2027.
Pour chacun des 50 énoncés suivants, cherche ce que Anasse Kazib a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
2. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
3. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
4. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
5. ID societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
6. ID societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
[Économie]
7. ID economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.
8. ID economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
9. ID economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.
10. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
11. ID fiscalite-baisse-prelevements-obligatoires : Le niveau total des prélèvements obligatoires doit baisser au cours du quinquennat.
12. ID fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
13. ID fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
[Immigration]
14. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
15. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
16. ID immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
[Santé]
17. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
18. ID sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
[Sécurité]
19. ID securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.
[Justice]
20. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
21. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
22. ID justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
23. ID justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
24. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
25. ID justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
[Institutions]
26. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
27. ID institutions-proportionnelle-legislatives : Les députés doivent être élus au scrutin proportionnel.
[Démocratie]
28. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
29. ID democratie-referendum-exceptionnel : Le recours au référendum doit rester exceptionnel.
30. ID democratie-referendum-initiative-citoyenne : Un référendum d'initiative citoyenne doit pouvoir être déclenché par une pétition signée par un nombre fixé d'électeurs.
31. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Numérique]
32. ID numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
33. ID numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
34. ID numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
[Agriculture]
35. ID agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
36. ID agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
37. ID agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.
38. ID agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.
[Défense]
39. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
40. ID defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
[Environnement]
41. ID environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
42. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
43. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
44. ID environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
[Transport]
45. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
46. ID transport-petites-lignes-maintenues : Les petites lignes ferroviaires doivent être maintenues même lorsqu'elles sont peu fréquentées.
[Énergie]
47. ID energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
48. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
49. ID energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.
50. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
```

### Nathalie Arthaud (Lutte ouvrière) — 50 questions sans position sourcée sur 87

```text
Personne : Nathalie Arthaud, Lutte ouvrière, candidat déclaré à la présidentielle 2027.
Pour chacun des 50 énoncés suivants, cherche ce que Nathalie Arthaud a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
2. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
3. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
4. ID international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
5. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
6. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
[Économie]
7. ID economie-alleger-regles-entreprises : Les règles encadrant la création et la gestion des entreprises doivent être allégées.
8. ID economie-controle-rachats-etrangers : Le contrôle de l'État sur le rachat d'entreprises françaises par des investisseurs étrangers doit être renforcé.
9. ID economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
10. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
11. ID fiscalite-reduire-droits-succession : Les droits de succession doivent être réduits pour les transmissions familiales.
12. ID fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
[Immigration]
13. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
14. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
15. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
16. ID immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
[Sécurité]
17. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
18. ID securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.
19. ID securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
[Justice]
20. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
21. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
22. ID justice-courtes-peines-alternatives : Les peines de prison de moins d'un an doivent être remplacées par des peines alternatives.
23. ID justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
24. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
25. ID justice-supprimer-reductions-automatiques : Les réductions automatiques de peine doivent être supprimées.
[Institutions]
26. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
27. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
28. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
29. ID democratie-referendum-exceptionnel : Le recours au référendum doit rester exceptionnel.
30. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Numérique]
31. ID numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
32. ID numerique-logiciels-libres-administration : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
33. ID numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
[Agriculture]
34. ID agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
35. ID agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
36. ID agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.
[Défense]
37. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
38. ID defense-renoncer-modernisation-dissuasion : La France doit renoncer à moderniser sa dissuasion nucléaire.
[Environnement]
39. ID environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
40. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
41. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
42. ID environnement-taxe-carbone-importations : Les entreprises doivent payer une taxe sur les émissions de gaz à effet de serre de leurs importations.
[Transport]
43. ID transport-subventionner-fret-ferroviaire : L'État doit subventionner le fret ferroviaire pour qu'il puisse concurrencer le transport routier.
[Énergie]
44. ID energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
45. ID energie-nouveaux-reacteurs-au-dela-epr2 : La France doit construire de nouveaux réacteurs nucléaires au-delà des six EPR2 prévus.
46. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
47. ID energie-reduire-part-nucleaire : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
48. ID energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.
49. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
[Éducation]
50. ID education-universite-sans-selection : Tout bachelier doit pouvoir s'inscrire à l'université dans la formation de son choix, sans sélection.
```

### François Asselineau (Union populaire républicaine) — 38 questions sans position sourcée sur 87

```text
Personne : François Asselineau, Union populaire républicaine, candidat déclaré à la présidentielle 2027.
Pour chacun des 38 énoncés suivants, cherche ce que François Asselineau a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
2. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
3. ID societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
4. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
[Économie]
5. ID economie-baisse-depense-publique : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
6. ID economie-supprimer-agences-etat : Une partie des agences et opérateurs de l'État doit être supprimée.
[Fiscalité]
7. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
8. ID fiscalite-impot-fortune-retabli : Un impôt sur la fortune incluant les actifs financiers doit être rétabli.
9. ID fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
10. ID fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
[Immigration]
11. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
12. ID immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.
13. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
14. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
15. ID immigration-regroupement-familial-ressources : Le regroupement familial doit être soumis à des conditions de ressources plus strictes.
16. ID immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
17. ID immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
18. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
19. ID immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
[Santé]
20. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
21. ID sante-hausse-franchises-medicales : Les franchises médicales payées par les patients doivent être augmentées.
22. ID sante-regulation-installation-medecins : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
[Sécurité]
23. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
24. ID securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.
25. ID securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
[Justice]
26. ID justice-arret-construction-prisons : La construction de nouvelles places de prison doit être arrêtée.
27. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
28. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
[Numérique]
29. ID numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
[Agriculture]
30. ID agriculture-alleger-normes-agricoles : Les normes environnementales imposées aux agriculteurs français doivent être allégées.
31. ID agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.
[Travail]
32. ID travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
33. ID travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
[Défense]
34. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
[Environnement]
35. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
36. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
[Énergie]
37. ID energie-petits-reacteurs-modulaires : L'État doit financer le développement de petits réacteurs nucléaires modulaires.
38. ID energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.
```

### Édouard Philippe (Horizons) — 36 questions sans position sourcée sur 87

```text
Personne : Édouard Philippe, Horizons, candidat déclaré à la présidentielle 2027.
Pour chacun des 36 énoncés suivants, cherche ce que Édouard Philippe a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-aide-developpement-0-7 : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
2. ID international-primaute-loi-nationale-v2 : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
3. ID international-quitter-commandement-otan : La France doit quitter le commandement intégré de l'OTAN.
4. ID international-sortir-marche-europeen-electricite : La France doit sortir du marché européen de l'électricité.
[Société]
5. ID societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
6. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
[Économie]
7. ID economie-accords-libre-echange : L'Union européenne doit conclure davantage d'accords de libre-échange.
8. ID economie-participations-etat-industrie : L'État doit prendre des participations dans les entreprises industrielles jugées stratégiques.
9. ID economie-prix-energie-reglementes : Les prix de l'énergie pour les ménages doivent être réglementés par l'État.
[Fiscalité]
10. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
11. ID fiscalite-reduire-allegements-cotisations : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.
[Immigration]
12. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
13. ID immigration-amende-sejour-irregulier : Le séjour irrégulier en France doit être sanctionné par une amende.
14. ID immigration-asile-examen-hors-europe-v2 : Les demandes d'asile doivent être examinées dans des centres situés hors du territoire de l'Union européenne.
15. ID immigration-regularisation-cinq-ans : Les étrangers sans titre de séjour présents en France depuis plus de cinq ans doivent pouvoir être régularisés.
16. ID immigration-regularisation-metiers-tension : Les travailleurs sans titre de séjour employés dans des métiers en tension doivent pouvoir être régularisés.
17. ID immigration-titre-sejour-longue-duree : Les étrangers en situation régulière doivent obtenir plus facilement un titre de séjour de longue durée.
18. ID immigration-visas-professions-qualifiees-v2 : Les conditions de délivrance des visas de travail aux personnes exerçant des professions qualifiées doivent être assouplies.
[Santé]
19. ID sante-centres-sante-publics : Chaque département doit disposer de centres de santé publics employant des médecins salariés.
[Sécurité]
20. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
[Institutions]
21. ID institutions-competences-retour-etat-v2 : Certaines compétences actuellement exercées par les collectivités territoriales doivent être transférées à l'État.
22. ID institutions-supprimer-senat : Le Sénat doit être supprimé.
[Démocratie]
23. ID democratie-champ-referendum-inchange : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
24. ID democratie-referendum-reserve-elus-v2 : Le déclenchement d'un référendum national doit rester de la compétence du président de la République ou du Parlement.
[Numérique]
25. ID numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
[Agriculture]
26. ID agriculture-pesticides-moitie-2030 : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
27. ID agriculture-prix-plancher-agricoles : Des prix plancher garantis doivent être fixés pour les principales productions agricoles.
[Défense]
28. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
[Environnement]
29. ID environnement-assouplir-artificialisation : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
30. ID environnement-supprimer-zfe : Les zones à faibles émissions dans les grandes villes doivent être supprimées.
[Transport]
31. ID transport-autoroutes-concedees-v2 : L'exploitation des autoroutes doit continuer à être confiée à des sociétés privées dans le cadre de concessions.
32. ID transport-concurrence-ferroviaire : Le transport ferroviaire de voyageurs doit être davantage ouvert à la concurrence.
[Énergie]
33. ID energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
34. ID energie-supprimer-aides-solaire-eolien : Les aides publiques à la production d'électricité solaire et éolienne doivent être supprimées.
35. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
[Éducation]
36. ID education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
```

### Juan Branco (Les Ruches) — 30 questions sans position sourcée sur 87

```text
Personne : Juan Branco, Les Ruches, candidat déclaré à la présidentielle 2027.
Pour chacun des 30 énoncés suivants, cherche ce que Juan Branco a dit ou fait personnellement. Réponds par lots de 10 énoncés maximum, en me demandant « suite » pour continuer.

[International]
1. ID international-renegocier-traites-competences : Les traités européens doivent être renégociés pour rendre des compétences aux États.
[Société]
2. ID societe-aide-active-a-mourir : L'aide active à mourir doit être autorisée pour les adultes atteints d'une maladie incurable.
3. ID societe-signes-religieux-universite : Le port de signes religieux ostensibles doit être interdit aux étudiants à l'université.
4. ID societe-uniforme-ecole-publique : Le port d'une tenue uniforme doit être obligatoire à l'école publique.
[Économie]
5. ID economie-reduire-nombre-fonctionnaires : Le nombre de fonctionnaires doit diminuer au cours du prochain quinquennat.
[Fiscalité]
6. ID fiscalite-baisse-impot-societes : Le taux de l'impôt sur les sociétés doit être abaissé.
7. ID fiscalite-supprimer-impots-production : Les impôts de production payés par les entreprises doivent être supprimés.
8. ID fiscalite-taxe-benefices-exceptionnels : Les bénéfices exceptionnels des grandes entreprises doivent être soumis à une taxe supplémentaire.
[Immigration]
9. ID immigration-ame-soins-urgents : L'aide médicale d'État doit être limitée aux soins urgents.
10. ID immigration-condamnes-perte-titre-sejour : Les étrangers condamnés à une peine de prison ferme doivent perdre leur titre de séjour.
11. ID immigration-prestations-duree-residence : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
12. ID immigration-supprimer-droit-du-sol : Le droit du sol doit être supprimé pour l'acquisition de la nationalité française.
[Sécurité]
13. ID securite-hausse-effectifs-police : Les effectifs de police et de gendarmerie doivent augmenter d'au moins 10 % sur le quinquennat.
14. ID securite-pouvoirs-polices-municipales : Les polices municipales doivent recevoir les mêmes pouvoirs d'enquête que la police nationale.
15. ID securite-reconnaissance-faciale-police : La reconnaissance faciale en temps réel doit être autorisée dans l'espace public pour la police.
[Justice]
16. ID justice-comparution-immediate-mineurs : Les mineurs de plus de 16 ans doivent pouvoir être jugés en comparution immédiate.
17. ID justice-peines-minimales-recidive : Des peines minimales doivent être rétablies pour les récidivistes.
18. ID justice-sanction-financiere-parents : Les parents de mineurs délinquants doivent pouvoir être sanctionnés financièrement.
[Numérique]
19. ID numerique-assouplir-regles-ia : Les règles européennes encadrant l'intelligence artificielle doivent être assouplies.
20. ID numerique-taxe-plateformes : Les grandes plateformes numériques doivent payer un impôt sur le chiffre d'affaires réalisé en France.
[Agriculture]
21. ID agriculture-retenues-eau-irrigation : La construction de retenues d'eau pour l'irrigation doit être facilitée.
[Travail]
22. ID travail-duree-travail-accord-entreprise : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
23. ID travail-retraite-62-ans : L'âge légal de départ à la retraite doit être ramené à 62 ans.
24. ID travail-retraite-au-dela-64-ans : L'âge légal de départ à la retraite doit être porté au-delà de 64 ans.
25. ID travail-retraite-capitalisation : Une part des retraites doit être financée par capitalisation.
[Défense]
26. ID defense-dissuasion-protection-europe-v2 : La France doit étendre explicitement sa doctrine de dissuasion nucléaire à la protection de ses partenaires européens.
[Environnement]
27. ID environnement-calendrier-logements-mal-isoles : L'interdiction de louer les logements les moins bien isolés doit être appliquée selon le calendrier prévu.
[Énergie]
28. ID energie-accelerer-eolien-terrestre : L'implantation d'éoliennes terrestres doit être accélérée.
29. ID energie-suspendre-nouvelles-eoliennes : L'installation de nouvelles éoliennes doit être suspendue.
[Éducation]
30. ID education-postes-baisse-demographique : Le nombre de postes d'enseignants doit être maintenu malgré la baisse du nombre d'élèves.
```
