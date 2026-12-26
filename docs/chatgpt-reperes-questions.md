# Recherche de sources avec ChatGPT : explications des questions

Pour la spec [018](../specs/018-reperes-questions/spec.md), lot pilote de 14 questions. Le fichier des [positions de candidats](chatgpt-recherche-sources.md) garde son propre prompt.

## Mode d'emploi

1. Ouvrir une nouvelle conversation ChatGPT avec la recherche web (ou la recherche approfondie), et coller le **prompt commun**.
2. Coller **un lot à la fois**. Une conversation par lot donne de meilleurs résultats.
3. Enregistrer chaque réponse telle quelle, dans un fichier par lot, hors du dépôt, et donner les fichiers à l'agent.
4. L'agent ouvre chaque lien et vérifie chaque valeur dans le document. Ce que ChatGPT affirme sans lien vérifiable n'est pas utilisé.

Si un seul lot est possible, commencer par le lot 1 : il contient les questions citées par les utilisateurs.

## Prompt commun

```text
Tu es documentaliste. Je prépare, pour un site citoyen français et neutre, des explications courtes sur des mesures débattues avant l'élection présidentielle de 2027. Je ne te demande ni ton avis, ni un texte prêt à publier. Je te demande de TROUVER DES SOURCES VÉRIFIABLES, que je relirai une par une.

Pour chaque mesure, je cherche quatre choses :
A. LA SITUATION ACTUELLE : la règle en vigueur aujourd'hui ou le dernier chiffre officiel.
B. CE QUE VEULENT LES PERSONNES D'ACCORD avec la mesure : leur but, dans leurs propres termes.
C. CE QUE VEULENT LES PERSONNES PAS D'ACCORD : leur but, dans leurs propres termes, avec le même soin et le même nombre de sources que B.
D. LES POINTS ADMIS PAR LES DEUX CAMPS, et ceux qui restent débattus.

Règles :
1. Ouvre réellement chaque page. N'invente jamais un lien, un chiffre, une date ou une citation. Si tu ne trouves rien de solide, écris « RIEN DE SOLIDE TROUVÉ ». Cette réponse est utile.
2. Pour A, utilise seulement des sources officielles ou primaires : Légifrance, service-public.fr, vie-publique.fr, Insee, Eurostat, OCDE, ministères et leurs services statistiques, RTE, Cour des comptes, Conseil d'État, Conseil constitutionnel, Parlement, Union européenne.
3. Pour B et C, donne au moins deux sources par camp, dont une écrite par des personnes qui défendent cet avis : débat ou rapport parlementaire, avis du CESE, contribution à une enquête publique, association, syndicat, organisation professionnelle, étude d'un organisme de recherche. La presse vient en dernier.
4. Ne cite aucun candidat à la présidentielle, aucun parti et AUCUN SONDAGE.
5. Les sites qui comparent des programmes, Wikipédia et les blogs ne sont pas des sources. S'ils t'aident, remonte au document d'origine.
6. Pour chaque chiffre : valeur exacte, unité, périmètre (métropole ou France entière, public visé), année des données, page ou tableau. Pour une évolution, donne toute la série disponible, sans choisir l'année de départ. Pour une comparaison, donne la France, la moyenne de l'Union européenne, l'Allemagne, l'Espagne, l'Italie, la Belgique et les Pays-Bas quand ils existent.
7. Si deux sources sérieuses se contredisent, donne les deux et explique la différence de méthode.
8. Vérifie que la règle est encore en vigueur aujourd'hui. Si une loi récente l'a changée, donne la date et le texte. Si la mesure est déjà appliquée, écris-le en premier, en majuscules.
9. Ne complète pas la mesure. Si elle ne dit pas comment, quand ou combien, garde ce flou.
10. Une citation est copiée mot pour mot, 30 mots au plus, avec sa page.

Format, pour chaque mesure :

ID : <identifiant>
A. SITUATION ACTUELLE
- Fait : …
  Valeur, unité, périmètre, année : …
  Source : organisme, titre, date de publication, page ou tableau, lien
B. D'ACCORD : leur but en une phrase
  Source 1 (qui parle, à quel titre, citation, date, page, lien)
  Source 2 …
C. PAS D'ACCORD : leur but en une phrase
  Source 1 …
  Source 2 …
D. ADMIS PAR TOUS : … (source)
   DÉBATTU : … (source)
E. DOUTES : ce que tu n'as pas pu vérifier, liens qui ne s'ouvrent pas, données anciennes

Avant de répondre, relis B et C : si une personne de ce camp ne signerait pas ta phrase, corrige-la.
Réponds « Compris » et attends le premier lot.
```

## Lot 1 : questions citées par les utilisateurs

```text
ID : energie-reduire-part-nucleaire
Mesure : La part du nucléaire dans la production d'électricité doit être progressivement réduite.
Faits à chercher :
- Répartition de la production d'électricité en France par source d'énergie
- Évolution de la part du nucléaire dans la production d'électricité en France
- Émissions de gaz à effet de serre par kilowattheure et par source, sur tout le cycle de vie
Ce que la mesure ne dit pas : L'énergie qui remplacerait le nucléaire, le rythme et le niveau visé.

ID : agriculture-pesticides-moitie-2030
Mesure : L'usage des pesticides de synthèse doit être réduit de moitié d'ici 2030.
Mots à expliquer avec une source officielle : pesticides de synthèse.
Faits à chercher :
- Évolution annuelle de l'usage des produits phytosanitaires en France, usages agricoles, selon l'indicateur officiel national
- Objectif public de réduction en vigueur : échéance, année de référence et indicateur
- Évolution des quantités de substances actives vendues en France, avec la part des produits de synthèse
Ce que la mesure ne dit pas : L'année de référence, l'indicateur utilisé et les solutions proposées aux agriculteurs.

ID : fiscalite-reduire-allegements-cotisations
Mesure : Les allègements de cotisations sociales accordés aux employeurs sur les salaires doivent être réduits.
Mots à expliquer avec une source officielle : cotisations sociales, allègements de cotisations.
Faits à chercher :
- Montant annuel des allègements généraux de cotisations employeurs en France, série annuelle
- Barème actuel des allègements selon le niveau de salaire
- Évaluations publiques de l'effet des allègements sur l'emploi et les salaires
Ce que la mesure ne dit pas : L'ampleur de la baisse, les salaires visés et l'usage des sommes récupérées.

ID : democratie-champ-referendum-inchange
Mesure : Le référendum sur un texte de loi doit rester limité à ses sujets actuels (notamment institutions, politique économique, sociale ou environnementale), sans être étendu à tous les domaines de la loi.
Mots à expliquer avec une source officielle : référendum législatif (article 11).
Faits à chercher :
- Sujets ouverts au référendum par l'article 11 de la Constitution, texte en vigueur
- Liste des référendums nationaux depuis 1958, avec leur objet et l'article utilisé
Ce que la mesure ne dit pas : Les sujets qui seraient ajoutés en cas d'extension.

ID : immigration-prestations-duree-residence
Mesure : L'accès des étrangers aux prestations sociales non contributives doit être soumis à cinq ans de résidence.
Mots à expliquer avec une source officielle : prestations sociales non contributives.
Faits à chercher :
- Durée de résidence exigée aujourd'hui des étrangers, prestation par prestation
- Liste des prestations contributives et non contributives en France
Ce que la mesure ne dit pas : Les prestations concernées et les exceptions, par exemple pour les réfugiés.
```

## Lot 2 : économie, travail, développement

```text
ID : economie-baisse-depense-publique
Mesure : La dépense publique doit baisser en proportion du PIB au cours du prochain quinquennat.
Mots à expliquer avec une source officielle : dépense publique.
Faits à chercher :
- Dépenses publiques en part du PIB en France, série annuelle
- Répartition des dépenses publiques françaises par fonction : retraites, santé, éducation, défense, etc.
- Dépenses publiques en part du PIB dans les pays de l'Union européenne, à périmètre identique
Ce que la mesure ne dit pas : L'ampleur de la baisse et les dépenses réduites.

ID : fiscalite-supprimer-impots-production
Mesure : Les impôts de production payés par les entreprises doivent être supprimés.
Mots à expliquer avec une source officielle : impôts de production.
Faits à chercher :
- Liste des impôts de production en France, montant de chacun et bénéficiaire
- Impôts de production en part du PIB dans les pays de l'Union européenne
Ce que la mesure ne dit pas : Les impôts supprimés, le calendrier et la compensation pour les collectivités locales.

ID : travail-duree-travail-accord-entreprise
Mesure : La durée légale du travail doit pouvoir être fixée par accord d'entreprise au-delà de 35 heures.
Mots à expliquer avec une source officielle : durée légale du travail, accord d'entreprise.
Faits à chercher :
- Définition de la durée légale et de ses effets sur les heures supplémentaires
- Ce qu'un accord d'entreprise peut déjà modifier en matière de temps de travail
- Durée hebdomadaire moyenne réelle des salariés à temps complet en France
Ce que la mesure ne dit pas : À partir de quelle heure la majoration de salaire serait due et la limite à ne pas dépasser.

ID : international-aide-developpement-0-7
Mesure : L'aide publique au développement doit atteindre 0,7 % du revenu national brut.
Mots à expliquer avec une source officielle : revenu national brut.
Faits à chercher :
- Aide publique au développement de la France en part du revenu national brut, série annuelle
- Même indicateur pour les autres pays donateurs, même année
Ce que la mesure ne dit pas : La date à atteindre, les pays aidés et la part de dons ou de prêts.
```

## Lot 3 : droit, santé, environnement, numérique

```text
ID : justice-supprimer-reductions-automatiques
Mesure : Les réductions automatiques de peine doivent être supprimées.
Mots à expliquer avec une source officielle : réduction de peine.
Faits à chercher :
- Régime des réductions de peine en vigueur, avec la date d'entrée en application et les personnes concernées
- Régime précédent des crédits de réduction de peine
Ce que la mesure ne dit pas : Si les réductions accordées pour bonne conduite ou efforts de réinsertion seraient gardées.

ID : international-primaute-loi-nationale-v2
Mesure : La France doit pouvoir appliquer sa loi nationale lorsqu'elle entre en conflit avec une règle de l'Union européenne.
Mots à expliquer avec une source officielle : primauté du droit européen.
Faits à chercher :
- Règle actuelle en cas de conflit entre une loi française et le droit de l'Union européenne
- Place de la Constitution française face au droit de l'Union dans les décisions des juridictions françaises
Ce que la mesure ne dit pas : Les domaines concernés, qui déciderait et les suites vis-à-vis des autres pays membres.

ID : sante-regulation-installation-medecins
Mesure : L'installation des médecins doit être régulée dans les zones déjà bien dotées.
Mots à expliquer avec une source officielle : zone bien dotée.
Faits à chercher :
- Règles actuelles d'installation des médecins libéraux en France et état des textes récents
- Nombre de médecins généralistes pour 100 000 habitants, par département
- Règles d'installation applicables à d'autres professions de santé
Ce que la mesure ne dit pas : La règle appliquée, les médecins concernés et la façon de classer les zones.

ID : environnement-assouplir-artificialisation
Mesure : Les objectifs de réduction de l'artificialisation des sols doivent être assouplis.
Faits à chercher :
- Objectifs légaux de réduction de l'artificialisation : échéances et période de référence
- Surface d'espaces naturels, agricoles et forestiers consommée chaque année en France
- Répartition de cette consommation par usage : habitat, activité, routes
Ce que la mesure ne dit pas : Ce qui serait assoupli : les dates, les quantités ou les projets comptés.

ID : numerique-logiciels-libres-administration
Mesure : Les administrations doivent utiliser en priorité des logiciels libres ou hébergés en Europe.
Mots à expliquer avec une source officielle : logiciel libre, hébergement de données.
Faits à chercher :
- Règles actuelles sur l'usage des logiciels libres et l'hébergement des données des administrations françaises
Ce que la mesure ne dit pas : Lequel des deux critères prime et ce que « en priorité » autorise comme exception.
```

La question sur les réductions de peine repose sur une règle changée par la loi du 22 décembre 2021. La réponse de ChatGPT doit confirmer le régime actuel ; si la question est mise en réserve, retirer ce bloc.
