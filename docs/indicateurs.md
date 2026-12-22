# Indicateurs du lancement

Lecture hebdomadaire (FR-009, SC-005) du tableau Umami du site (région UE, conservation 6 mois).
Les événements et leurs champs sont fixés par
[measurement-events.md](../specs/012-lancement-feedback/contracts/measurement-events.md).

## Lire le tunnel dans Umami

1. Ouvrir le site `radar-2027-six.vercel.app` dans Umami, période : la semaine ISO écoulée.
2. Rapport **Funnel**, étapes de type « événement », dans l'ordre :
   `accueil-vu` → `sujets-valides` → `questionnaire-commence` → `questionnaire-termine` →
   `resultats-affiches` → `partage`.
3. Par mode : filtrer sur la propriété `mode` (`court` ou `complet`). `accueil-vu` et
   `sujets-valides` n'ont pas de mode : lire le tunnel filtré à partir de
   `questionnaire-commence`.
4. Rapport **Events** : `resultats-partages-ouverts` et `verdict-*` (à partir du lot C1).

La **vue d'ensemble** (visiteurs, visites, pays, appareils) ne compte que les visites contenant une
page vue. Le site n'en envoyait aucune avant le 2026-12-22 : elle affiche zéro pour toute la période
antérieure, alors que les rapports Events et Funnel sont justes. Ne pas la lire avant cette date.

Les trois indicateurs se calculent sur les **totaux d'événements** du rapport Events, pas sur les
visiteurs du Funnel.

## Définitions et cibles

| Indicateur | Définition | Cible |
|---|---|---|
| Complétion | `questionnaire-termine` ÷ `questionnaire-commence` | ≥ 60 % |
| Partage | `partage` ÷ `resultats-affiches` | ≥ 10 % |
| Confiance perçue (par mode) | (`verdict-oui` + `verdict-en-partie`) ÷ tous les `verdict-*` | ≥ 70 % |

## Ce que les chiffres ne disent pas

- **Complétion** : reprendre un questionnaire interrompu ou modifier ses réponses mène à
  `questionnaire-termine` sans nouveau `questionnaire-commence` ; revenir corriger une réponse
  depuis l'écran de fin compte une seconde fin. Le taux est donc légèrement surestimé.
- **Partage** : chaque copie ou partage compte ; une même personne peut partager deux fois.
- **Résultats ouverts depuis un partage** : un visiteur qui rouvre plus tard son propre lien est
  compté ici (aucun identifiant ne permet de le distinguer).
- **Absents du comptage** : navigateurs avec « ne pas suivre » ou GPC, bloqueurs, pannes. Les
  chiffres sont des ordres de grandeur, les rapports entre étapes restent lisibles.

## Quota

Offre Hobby : 100 000 événements par mois (un parcours complet en émet une dizaine, pages vues comprises). **Alerte à
80 000** : le noter dans le relevé et décider avant la fin du mois. Un dépassement n'a aucun effet
sur le site, seule la mesure s'arrête.

## Relevé hebdomadaire

| Semaine (ISO) | Commencés | Complétion | Partage | Confiance (court / complet) | Événements du mois | Remarque |
|---|---|---|---|---|---|---|
