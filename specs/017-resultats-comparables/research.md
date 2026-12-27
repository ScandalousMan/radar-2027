# Research: 017 Résultats comparables

Mesures du 2026-12-27 sur la v8 : 4 000 répondants simulés par mode, dont la moitié répond au hasard et l'autre moitié suit en partie un candidat, avec 3 à 5 sujets clés et 8 % de questions passées. Le script est à usage unique et n'est pas versionné. Les vraies réponses donneront d'autres parts.

## R1. Où calculer le résumé

**Decision** : un module `src/core/summary`, qui lit la sortie de `scoreCandidates` sans la modifier.

**Rationale** : choisir et trier des sujets est une règle publiée dans la Méthodologie. Elle doit être pure et testée (principe III). La dépendance va de `summary` vers `score`, donc aucun score ne peut changer.

**Alternatives considered** : calcul dans `view-model.ts` (règle hors du cœur) ; champs ajoutés au `Scoreboard` (touche au contrat du score et à ses fixtures).

## R2. Pourcentages par sujet en mode court

**Decision** : extraire de `themes.ts` une fonction `subjectScores`, qui donne un score pour chaque sujet quel que soit le mode. `themeScores` l'emploie pour ses lignes de sujet. La ligne « Autres sujets » du mode court garde son calcul et son rôle dans le score global.

**Rationale** : une seule moyenne par sujet dans le code, donc les mêmes valeurs partout (SC-001). En v8, chaque sujet du mode court compte deux ou trois questions.

**Alternatives considered** : recalculer le tableau de scores en mode complet avec les réponses du mode court (`StateError`, car la sélection diffère).

## R3. Choix des sujets les plus et les moins alignés

**Decision** :

1. Écarter les sujets clés et les sujets sans score.
2. « Le plus alignés » : les trois premiers par pourcentage exact décroissant, puis nombre de questions décroissant, puis ordre habituel.
3. « Le moins alignés » : parmi les sujets restants, ceux dont le pourcentage exact est **strictement inférieur** à celui du dernier sujet retenu en 2. Les trois premiers par pourcentage croissant, puis nombre de questions décroissant, puis ordre habituel.

**Rationale** : sans la comparaison stricte, un même pourcentage figure dans les deux listes dans 6,7 % des résumés du mode court et 0,8 % en mode complet. Dire à la fois « le plus » et « le moins » pour deux sujets à 50 % serait faux. La règle vide la seconde liste, alors qu'il reste des sujets, dans 1 % des résumés en mode court et presque jamais en mode complet. La spec écrit « au plus trois ».

**Alternatives considered** : afficher tous les ex æquo (listes trop longues) ; second tri obtenu en inversant le premier (à égalité, il ferait passer d'abord le sujet qui compte le moins de questions, contre la règle de la spec).

## R4. Tous les autres sujets au même pourcentage

**Decision** : comparer les pourcentages **affichés**, à partir de deux sujets. Une seule ligne donne le pourcentage et le nombre de sujets.

**Rationale** : la personne voit des nombres tronqués. Le cas se produit dans 0,4 % des résumés du mode court. Avec un seul autre sujet, il va dans « le plus alignés ».

## R5. Mener au détail des questions d'un sujet

**Decision** : la fiche regroupe les questions par sujet dans les deux modes. Chaque question reste écrite une seule fois, sous son sujet principal. Sous un sujet, une liste « Ces questions comptent aussi dans ce sujet » mène à celles qui sont écrites ailleurs.

**Rationale** : 27 des 88 questions de la v8 portent deux sujets et comptent dans les deux. Aujourd'hui, la fiche ne les montre que sous le premier, et le mode court met tous les autres sujets dans un seul groupe. Le pourcentage d'un sujet ne se vérifierait donc pas à partir de ses questions (FR-006).

**Alternatives considered** : répéter la question sous ses deux sujets (page plus longue, identifiants en double, et la personne croirait à deux questions).

**Attention** : les liens internes ne doivent pas utiliser `#…`, car le fragment contient les réponses. Ce sont des boutons qui déplacent la page et le focus.

## R6. Ouvrir la fiche sur un sujet

**Decision** : `ViewState` de la fiche reçoit un `subjectId` facultatif, gardé dans `history.state`. À l'ouverture, le focus va au titre du sujet. Au retour, il revient au sujet touché dans le classement. Un `subjectId` inconnu est ignoré.

**Rationale** : même mécanisme que la fiche actuelle. L'adresse et le lien ne changent pas (FR-011).

## R7. Raison d'un candidat non classé

**Decision** : le cœur renvoie une raison typée : trop peu de positions connues, trop peu de positions sur les sujets clés, ou aucune réponse. Le nombre requis est le plus petit entier qui atteint 60 % des réponses. Les candidats sont triés par nom affiché, avec la même règle que l'Exemplarité. Leur liste passe juste après le classement.

**Rationale** : un candidat peut dépasser 60 % et rester non classé, quand aucun sujet clé n'a deux questions répondues où sa position est connue. Le texte reste vrai si la personne a passé ces questions. C'est le cas de 9 % des non classés en mode court. Écrire « il en faudrait 20 » quand 22 positions sont connues serait absurde. L'ordre actuel est celui du jeu publié, qui n'est pas alphabétique.

**Conservé** : la part des questions où la position du candidat est connue (012, FR-004), et le bouton « Comparer », qui répond à un choix de la personne. Le résumé lui-même ne contient aucune comparaison.

## R8. Ce qui sépare deux candidats

**Decision** : le cœur liste les questions répondues par une valeur où les deux positions sont connues et différentes. Tri : écart décroissant, puis question liée à un sujet clé (principal ou second), puis identifiant. Cinq au plus. Les deux premiers viennent de l'ordre du classement, ex æquo compris. La personne peut choisir deux autres candidats **classés**.

**Rationale** : les non classés sont exclus, car aucune comparaison ne doit les situer par rapport aux classés (US2). Le mot « désaccord » serait inexact : en mode court, l'écart de la cinquième question n'est souvent que d'un cran, par exemple « plutôt d'accord » et « tout à fait d'accord ». Le texte dit « ce qui sépare » et « positions différentes ».

**Deux cas sans liste** : positions toutes identiques, ou aucune question où les deux positions sont connues. Chacun a son texte.

## R9. Charger les sources sans révéler le résultat

**Decision** : les questions, la réponse et les deux positions s'affichent tout de suite, car elles sont déjà dans le jeu principal. À l'approche de la section, le navigateur charge les fichiers de sources de **tous** les candidats de la version du lien, dans l'ordre du jeu. En cas d'échec, les positions restent affichées et un bouton recharge les sources.

**Rationale** : les citations et les sources sont dans un fichier par candidat. Charger d'office ceux des deux premiers inscrirait les deux premiers candidats de la personne dans les journaux de l'hébergeur, avec son adresse IP. Le principe II l'interdit. Charger tous les fichiers donne la même suite de requêtes à tout le monde. Coût en v8 : 17 fichiers, 147 Ko compressés (182 Ko au plus pour les autres versions), gardés en cache pour les fiches.

**Alternatives considered** : les charger sur un clic (la première paire affichée reste celle des deux premiers) ; ajouter les sources au jeu principal (nouvelle version, jeu plus lourd pour tous) ; ne montrer que le niveau de preuve (FR-009 demande la source).

**Conséquence** : la règle de la 005 « fichier chargé à l'ouverture d'une fiche seulement » est complétée. L'ouverture d'une fiche ou d'une comparaison ne change pas.

## R10. Classement serré

**Decision** : compter les candidats dont le pourcentage affiché est à cinq points ou moins de celui du premier, premier compris. À partir de deux, un encart le dit. Un autre texte s'affiche quand tous les classés sont « mitigés » (40 à 59 %, bornes lues dans `BANDS`). Si les deux cas se produisent, un seul encart contient les deux textes.

**Rationale** : la phrase « l'ordre peut changer avec une ou deux réponses » est vérifiée. Changer une seule réponse suffit à changer le premier dans 100 % des 468 cas serrés testés en mode court et 98,6 % des 557 cas en mode complet. L'encart s'affichera souvent, dans environ 60 % des résultats en mode court et 68 % en mode complet, d'où un ton d'information et deux phrases courtes.

## R11. Page Méthodologie

**Decision** : ajouter trois règles à la section du calcul : résumé, écarts entre deux candidats, classement serré. Les nombres (3, 5, 5 points, 2 questions) viennent des constantes du cœur.

**Rationale** : FR-012. Une constante modifiée change le texte et le calcul en même temps.
