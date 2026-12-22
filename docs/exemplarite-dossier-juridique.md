# Exemplarité — dossier pour la relecture juridique externe

Préparé le 2026-12-22 pour la tâche T068 de la spec 011. À remettre à un avocat qui pratique le **droit
de la presse** et la **protection des données**. Ce dossier a été rédigé par un assistant logiciel, sans
avis de juriste : les textes cités sont des points de départ à vérifier, pas des conclusions.

Aucun candidat n'est nommé ici et aucun fait réel n'a été écrit dans le dépôt.

## 1. Le projet en bref

- [radar-2027](https://radar-2027-six.vercel.app) : site gratuit, sans publicité, tenu par un particulier
  non journaliste. Il compare les réponses d'un visiteur aux positions des candidats déclarés à la
  présidentielle de 2027. Les réponses restent dans le navigateur.
- Le code **et les données** sont dans un dépôt GitHub **public**. Chaque version publiée des données est
  un fichier public, conservé pour que les liens partagés restent exacts.
- La rubrique « Exemplarité » est codée, testée sur des personnes fictives, et invisible sur le site.

## 2. Ce que la rubrique afficherait

| Catégorie | Contenu | Libellé de force actuel |
|---|---|---|
| Condamnation définitive | condamnation pénale personnelle, sans recours possible | « évidence forte » |
| Procédure en cours | enquête ou information judiciaire annoncée par le parquet ou la juridiction, mise en examen, renvoi, condamnation non définitive | « évidence faible » |
| Soutien | soutien public, personnel et daté à une personne condamnée définitivement, sur les faits de la condamnation | « évidence faible » |

Pour chaque fait : qualification selon la décision ou l'acte, juridiction, date, stade, peine, sources,
date de vérification.

**Garde-fous déjà en place**

- Source : une décision ou un communiqué officiel, ou au moins deux médias distincts qui rapportent
  l'acte. Une enquête révélée par la presse seule est refusée.
- Mention à côté de chaque procédure : « Présumé innocent : aucune condamnation définitive. »
- Sans fait : « Aucun fait judiciaire relevé à la date du JJ/MM/AAAA. »
- Même recherche, datée et consignée, pour chaque candidat.
- Relaxe, acquittement, non-lieu, classement, prescription : retiré de l'affichage à la version suivante.
- Condamnation amnistiée, réhabilitée ou effacée : jamais enregistrée.
- Aucun effet sur le score ni sur le classement, aucun total, ordre alphabétique.

Le visiteur peut répondre à huit questions de principe, sans nom de personne ni de parti (par exemple :
« Un casier judiciaire vierge doit être exigé pour se présenter à une élection nationale »). Les faits
qui se rapportent à ses exigences apparaissent alors sous chacune d'elles.

## 3. Questions posées

Pour chacune : **oui, non, ou oui à condition de…**. Les questions A et B peuvent arrêter le projet ; les
autres le modifient.

### A. Avons-nous le droit de tenir ces données ?

Point absent de la spec, relevé en préparant ce dossier. L'article 46 de la loi Informatique et Libertés
réserve à une liste limitative de responsables les traitements de données relatives aux condamnations et
aux infractions (RGPD, article 10). L'article 80 écarte cette règle, si c'est nécessaire à la liberté
d'expression et d'information, pour l'expression « universitaire, artistique ou littéraire » et pour
l'activité de journaliste exercée « à titre professionnel ».

1. Un particulier non journaliste peut-il s'appuyer sur l'article 80, ou directement sur l'article 85 du
   RGPD ? Sinon, une autre structure (association, média partenaire) le permettrait-elle ?
2. Ces mêmes règles couvrent-elles les enquêtes et mises en examen, et le nom des tiers condamnés
   (catégorie « Soutien ») ?
3. Faut-il informer les candidats, tenir un registre, mener une analyse d'impact ? Comment traiter une
   demande d'opposition ou d'effacement ?

### B. Peut-on publier dans un dépôt public et des versions conservées ?

Un fait retiré du site (relaxe, amnistie, réhabilitation) resterait lisible dans l'ancien fichier de
données et dans l'historique du dépôt.

4. Est-ce acceptable ? Sinon, laquelle de ces solutions suffit ?
   - **B1** : les faits vivent dans un seul fichier « à jour », hors des versions conservées et hors du
     dépôt public ; un retrait est alors effectif partout. *Solution que nous proposons.*
   - **B2** : versions conservées, avec purge des anciens fichiers et de l'historique à chaque retrait. Les
     copies déjà faites par des tiers nous échappent.
   - **B3** : versions conservées, avec un avertissement daté.
5. Sous quel délai un fait doit-il être retiré ou mis à jour après une décision ? La règle actuelle
   (« à la version suivante », vérification au plus tous les 30 jours) suffit-elle ?

### C. Présomption d'innocence (Code civil, article 9-1)

6. Le terme « évidence faible » appliqué à une procédure peut-il se lire comme un indice de culpabilité ?
   Nous proposons de supprimer les mots « évidence forte / faible » de l'affichage et de ne garder que la
   catégorie et le stade.
7. « Présumé innocent : aucune condamnation définitive » : la seconde moitié serait fausse pour une
   personne déjà condamnée dans une autre affaire. Nous proposons : « Présumé innocent dans cette
   procédure. » Est-ce suffisant pour une condamnation frappée d'appel ou de pourvoi ?
8. Rapprocher une procédure en cours d'une exigence du visiteur (« un élu visé par une procédure doit
   quitter ses fonctions ») crée-t-il un risque, même sans conclusion ?

### D. Diffamation (loi du 29 juillet 1881)

9. Deux articles de presse concordants suffisent-ils pour la bonne foi, ou faut-il toujours la décision ou
   un communiqué officiel ?
10. Classer les faits par domaine (probité, financement politique, fiscalité, atteinte aux personnes,
    expression publique) ajoute-t-il une qualification qui nous serait imputée ?
11. La catégorie « Soutien » expose deux personnes : le candidat et le tiers condamné. Faut-il la garder, ne
    pas nommer le tiers, ou la supprimer ?

### E. Condamnations amnistiées, réhabilitées ou effacées

12. La règle « jamais enregistrée » est-elle nécessaire, suffisante ? Points à vérifier : portée de
    l'article 133-11 du Code pénal (personnes ayant connaissance de la condamnation « dans l'exercice de
    leurs fonctions ») et effet de la décision n° 2013-319 QPC du 7 juin 2013.
13. La réhabilitation de plein droit intervient sans publicité : comment la vérifier, sachant que nous
    n'avons pas accès au casier ? Faut-il une limite d'ancienneté ?

### F. « Aucun fait judiciaire relevé »

14. Cette phrase nous engage-t-elle si un fait existe et nous a échappé ? Faut-il préciser les sources
    consultées ?

### G. Période électorale et droit de réponse

15. Y a-t-il des règles propres aux semaines du scrutin (fausses informations, propagande, éléments
    nouveaux auxquels l'adversaire ne peut plus répondre) ? Faut-il geler la rubrique, et à quelle date ?
16. Le site doit-il désigner un directeur de la publication et prévoir une procédure de droit de réponse ?
    Sous quel délai ?

## 4. Ce que nous attendons

1. Une réponse par question, avec les conditions.
2. Une relecture des libellés de la partie 2 et de la page Méthodologie (textes fournis sur demande).
3. Un avis d'ensemble : **ouvrir, ouvrir sous conditions, ou ne pas ouvrir**.

## 5. Ce qui se passe ensuite (usage interne)

- L'avis est consigné dans `data/relectures/<date>-exemplarite-juridique.md`. **Ce fichier lève le verrou
  de publication `EXEM-LEGAL` : ne le créer qu'une fois l'avis reçu et favorable.** Le présent dossier est
  dans `docs/` pour cette raison. Ne pas y verser la consultation elle-même sans l'accord de l'avocat : le
  dépôt est public.
- Les propositions B1, 6 et 7 changent le code et les contrats de la 011 ; elles attendent l'avis.
- Tant que l'avis manque : ni fait réel, ni source judiciaire, ni journal nominatif dans le dépôt, même en
  brouillon.

## Textes cités

- [Loi Informatique et Libertés, articles 46 et 80](https://www.cnil.fr/fr/la-loi-informatique-et-libertes)
  (texte lu sur le site de la CNIL le 2026-12-22).
- RGPD, articles 10 et 85 ; Code civil, article 9-1 ; Code pénal, article 133-11 ; loi du 29 juillet 1881 :
  non relus dans leur version en vigueur.
- [Conseil constitutionnel, n° 2013-319 QPC](https://www.dalloz-actualite.fr/document/cons-const-7-juin-2013-n-2013-319-qpc)
  et [CEDH, Hurbain c. Belgique, 4 juillet 2023](https://www.dalloz-actualite.fr/document/cedh-4-juill-2023-hurbain-c-belgique-n-5729216)
  (archives en ligne et droit à l'oubli) : connus par des résumés, à vérifier.
