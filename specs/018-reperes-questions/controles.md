# Contrôles de la 018

## T067 et T068 : lot G (2026-12-29, v9)

### Contrôles automatiques

| Contrôle | Résultat |
|---|---|
| `pnpm lint`, `pnpm typecheck` | Sans erreur |
| `pnpm data:validate`, `data:explanations --check`, `data:glossary --check` | Sans erreur |
| Tests unitaires, rejeu des versions 1 à 9 compris | 2 311 réussis, fixtures non modifiées |
| Stories avec axe, thèmes clair et sombre | 644 réussies |
| `pnpm check:wording` | Aucun mot écarté |
| `pnpm build:e2e && pnpm e2e` | 287 réussis sur 288, puis le dernier après adaptation du test (voir plus bas) |
| `git diff --stat origin/main -- public/data` | Vide |

### Scénarios

Avec la banque et les explications fictives, par `e2e/explanation.spec.ts`, sur ordinateur et en 375 px. Captures relues à 320, 568 et 1 100 px, en clair, et à 1 100 px en sombre.

| Scénario | Résultat |
|---|---|
| 1. Rien d'ouvert | 25 questions, un clic par question, aucune requête |
| 2. Ouvrir et fermer | Croix, Échap, appui à l'extérieur, bouton : réponse choisie aux flèches gardée, page immobile, focus sur le lien |
| 3. Requêtes | Trois ouvertures, une seule requête sans paramètre, aucun évènement de mesure |
| 4. Hors connexion | Message et énoncé affichés, « Réessayer » fonctionne au retour du réseau. Même résultat si seul le fichier est injoignable |
| 5. Sans explication | Aucun lien, bloc d'exemplarité compris |
| 7. Ancien lien | Lien de la version 1 fictive : mêmes scores et mêmes rangs, explication actuelle avec sa date. Le rejeu des vraies versions passe par les tests unitaires |
| 8. Lecteur d'écran | Ordre lu dans l'arbre d'accessibilité : énoncé, phrase et tableau de l'infographie, « pas d'accord », « d'accord », points ouverts. Aucun essai avec un vrai lecteur d'écran |
| 9. Contrôle | Source retirée, relecture manquante et avis trop long : refusés par les tests de la règle `EXPL`, qui n'a pas changé. Le corpus n'a pas encore d'explication à modifier |

Le scénario 6 (référendum) attend la rédaction du lot E.

### Build normal, sans explication publiée

Questionnaire court complet, fiche d'un candidat et Méthodologie avec la vraie v9 : aucun lien, aucune requête, aucune section sur les explications.

### Écarts et remarques

- **Défaut corrigé** : une fois les sources ouvertes, la boîte entière défilait et la croix disparaissait. Les textes réservés aux lecteurs d'écran agrandissaient la boîte. Un parcours et une story le vérifient.
- **Un arrêt de plus au clavier** : sur une question expliquée, la touche Tab passe par le lien avant les réponses. Le parcours au clavier de la 004 en tient compte.
- **Choix du lot** : voir [tasks.md](tasks.md).

## T069 : aperçu des vraies explications (2026-12-30, v9)

- **Aperçu** : `https://radar-2027-git-018-explications-pilote-scandalousmans-projects.vercel.app`, construit sur la pull request 105. Dans Vercel, la branche `018-explications-pilote` est la seule exception à la règle qui ignore les aperçus. Cette exception est à retirer après la fusion.
- **Accès sans compte** : pas encore ouvert. L'aperçu demande une connexion Vercel.
- **Contenu** : vérifié sur le même export (`pnpm build`), servi en local, car l'aperçu est protégé.

| Contrôle | Résultat |
|---|---|
| Mode complet, 320 px en clair et 1 100 px en sombre | 12 explications sur 12 ouvertes, tous les textes présents, sources dépliées, aucun défilement horizontal, Échap ferme |
| Mode court, 375 px | 6 explications rencontrées sur 36 questions, mêmes contrôles |
| Questions sans explication | Aucun lien sur les questions contrôlées (une sur neuf) |
| Erreurs JavaScript | Aucune |

`democratie-referendum-tous-sujets` n'est pas dans la v9 et n'apparaît donc pas dans l'aperçu. Reste à la lire dans Storybook avec ses données réelles.
