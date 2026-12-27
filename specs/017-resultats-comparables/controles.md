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
