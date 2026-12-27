# Contrôles de la 017

## T032 : lot B1 (2026-12-27, v8)

### Contrôles automatiques

| Contrôle | Résultat |
|---|---|
| `pnpm lint`, `pnpm typecheck` | Sans erreur |
| Tests unitaires, rejeu des versions 1 à 8 compris | Réussis, fixtures non modifiées |
| Stories avec axe, thèmes clair et sombre | Réussies |
| `pnpm check:wording` | Aucun mot écarté |
| `pnpm build:e2e && pnpm e2e` | Réussis, sur ordinateur et en 375 px |
| `git diff --stat origin/main -- public/data` | Vide |

### Scénarios à l'écran

Parcourus par un script sur le site construit, avec la vraie v8, dans les deux modes. Clair à 1280 px, sombre à 320 px. Captures relues.

| Scénario | Résultat |
|---|---|
| 1. Résumé | Les 337 sujets des résumés, pour tous les candidats des deux modes, ont le même pourcentage et le même nombre de questions que dans la fiche |
| 2. Ouvrir un sujet | Focus sur le titre du sujet, à 16 px du haut de l'écran une fois les citations chargées. Au retour, focus sur le sujet touché, résumé encore ouvert à 320 px, adresse inchangée |
| 3. Non classés | Ordre alphabétique, « Édouard » entre « Dominique » et « François ». Raison avec nombres connus et requis, ni rang ni score global. Quand toutes les questions des sujets clés sont passées, 15 candidats en mode court et 12 en mode complet ont le texte sur les sujets clés |
| 8. Anciens liens | v1 et v7, un lien par mode : mêmes candidats classés, même ordre et mêmes rangs que les fixtures, avec le résumé |
| 9. Clavier | Classement, fiche, retour, comparaison et partage au clavier seul (`e2e/results.spec.ts`). Noms des candidats en titres de niveau 3. Aucun essai avec un vrai lecteur d'écran |

### Écarts et remarques

- **Nom accessible d'un sujet** : axe refuse un `aria-label` qui ne reprend pas le texte visible. La phrase du contrat est donc écrite pour les lecteurs d'écran seulement, comme dans `ThemeScoreList`.
- **Textes ajoutés au contrat** : `ui.subjectSummary.moreLabel` et `lessLabel`, qui ajoutent le nom du candidat au bouton des autres sujets.
- **`results.candidate.insufficient`** devient « Ce candidat n'est pas classé. », car la raison exacte suit.
- **Débordement corrigé** : en mode complet à 320 px, la rangée de sujets de la 015 élargissait la page à 390 px. Le défaut existait avant ce lot.
- **Navigation au clavier** : chaque sujet est un bouton, donc le classement compte une dizaine d'arrêts par candidat. Deux boucles de test, limitées à 80 et 200 tabulations, vont désormais jusqu'à 500.

## T042 : lot B2 (2026-12-27, v8)

### Contrôles automatiques

| Contrôle | Résultat |
|---|---|
| `pnpm lint`, `pnpm typecheck` | Sans erreur |
| Tests unitaires, rejeu des versions 1 à 8 compris | Réussis, fixtures non modifiées |
| Stories avec axe, thèmes clair et sombre | Réussies |
| `pnpm check:wording` | Aucun mot écarté |
| `pnpm build:e2e && pnpm e2e` | Réussis, sur ordinateur et en 375 px |
| `git diff --stat origin/main -- public/data` | Vide |

### Scénarios à l'écran

Parcourus par un script sur le site construit, avec la vraie v8 : quatre résultats, deux par mode. Clair à 1280 px, sombre à 320 px. Captures relues.

| Scénario | Résultat |
|---|---|
| 4. Ce qui sépare | 1 140 lignes affichées, pour les deux premiers et beaucoup d'autres paires, égales à un tri refait à partir du jeu publié, sans le code du cœur. Chaque position a sa citation et sa source |
| 5. Requêtes | Aucune en haut de page. À l'approche de la section, 17 fichiers, un par candidat, dans l'ordre du jeu et dans le même ordre pour quatre premières paires différentes |
| 6. Sans réseau | Les cinq questions et les positions restent affichées. « Recharger les citations » affiche ensuite les sources |
| 9. Clavier | Paire changée au clavier dans la liste native. Après un rechargement, le focus va au titre de la section, car le bouton disparaît. Aucun essai avec un vrai lecteur d'écran |

### Écarts et remarques

- **Message d'échec commun à tous les candidats** : si un fichier manque, le message s'affiche même quand son candidat n'est pas dans la paire. Un message limité à la paire ferait du rechargement un indice sur les candidats comparés, ce que R9 veut éviter.
- **« Rien à comparer » ne peut pas arriver entre deux classés** : chacun a au moins 60 % de positions connues, donc 20 % au moins en commun. Le texte et l'état existent, testés sur un classement fabriqué.
- **Texte ajouté au contrat** : `results.differences.error`. Le chargement et le bouton reprennent `results.candidate.detailLoading` et `detailRetry`.
- **Paire annoncée** : le titre de la section est une zone `aria-live`, car un échange modifie aussi l'autre liste.

## T048 à T050 : lot B3 (2026-12-27, v8)

### Contrôles automatiques

| Contrôle | Résultat |
|---|---|
| `pnpm lint`, `pnpm typecheck` | Sans erreur |
| Tests unitaires, rejeu des versions 1 à 8 compris | Réussis, fixtures non modifiées |
| Stories avec axe, thèmes clair et sombre | Réussies |
| `pnpm check:wording` | Aucun mot écarté |
| `pnpm build:e2e && pnpm e2e` | Réussis, sur ordinateur et en 375 px, en deux passages (voir la remarque sur la scène 3D) |
| `public/data` et fixtures de rejeu depuis le début de la 017 | Aucun fichier modifié |

### Scénarios à l'écran

Parcourus par un script sur le site construit, avec la vraie v8 : trois résultats par mode (serré, premier détaché, tous mitigés). Clair à 1280 px, sombre à 320 px. Une partie des captures a été relue.

| Scénario | Résultat |
|---|---|
| 1 et 2. Résumé, ouvrir un sujet | 438 sujets égaux à la fiche. Focus sur le sujet ouvert, puis sur le sujet touché au retour, adresse inchangée |
| 3. Non classés | Ordre alphabétique, nombres connus et requis recalculés à partir du jeu publié, ni rang ni score global |
| 4. Ce qui sépare | 84 paires égales à un tri refait sans le code du cœur |
| 5 et 6. Requêtes, sans réseau | Aucune requête en haut de page, puis un fichier par candidat, dans le même ordre pour tous les résultats. Positions affichées après un échec, puis sources rechargées |
| 7. Classement serré | Encart égal à un calcul refait à partir des pourcentages lus à l'écran : 3 candidats en 5 points, premier à 10 points d'avance ou plus sans encart, tous entre 40 et 59 %. Quand les deux cas se produisent, un seul encart porte les deux textes |
| 8. Anciens liens | v1 et v7, un lien par mode : même ordre, mêmes rangs et mêmes pourcentages que les fixtures |
| 9. Clavier | Autres sujets ouverts au clavier, noms des candidats en titres de niveau 3. Le changement de paire au clavier, vérifié au lot B2, n'a pas été refait. Aucun essai avec un vrai lecteur d'écran |

### Écarts et remarques

- **Deux textes corrigés à la relecture (T048)** : avec une seule réponse, la raison d'un non classé disait « vos 1 réponses ». Avec une seule question, la fiche disait « Ces questions comptent aussi ». Le contrat est mis à jour.
- **Texte ajouté au contrat** : `methodology.scoring.summaryTies`, pour les égalités et les listes courtes.
- **Banque fictive** : ses profils se répètent, donc aucun jeu de réponses simple n'y détache le premier. Le parcours sans encart construit ses réponses à partir des positions d'un candidat.
- **Scène 3D sous charge** : avec 6 processus Playwright, 5 tests de `place.spec.ts` et `measure.spec.ts` ont dépassé leur délai, dont 2 aussi au second essai. Rejoués à 3 processus sans second essai, les 44 tests de ces deux fichiers passent.
