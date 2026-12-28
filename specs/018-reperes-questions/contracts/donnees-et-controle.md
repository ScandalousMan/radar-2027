# Contrat : données et contrôle des explications

Champs : [data-model.md](../data-model.md).

## `pnpm data:explanations [--check] [--preview] [--date <YYYY-MM-DD>] [--corpus <dossier>]`

| Appel | Effet | Code |
|---|---|---|
| sans option | valide, puis écrit `public/data/explanations.json` ; contenu inchangé : la date n'est pas réécrite | 0 |
| `--check` | n'écrit rien ; échoue si le fichier publié ne suit pas le corpus | 0 ou 1 |
| `--preview` | accepte aussi une explication à qui il manque seulement la relecture extérieure | 0 |
| explication non conforme | nomme la question et le motif, n'écrit rien | 1 |

Un corpus sans explication relue publie la grille et une liste vide. Aucune version n'est créée.

## `pnpm data:source fetch <url> --explication <question> …`

Enregistre le texte du document dans le cache et affiche son empreinte. Rien n'est ajouté aux sources des candidats.

## Règle `EXPL`

Chaque message commence par l'identifiant de la question.

### Erreurs

| Cas | Exigence |
|---|---|
| question inconnue, nom de fichier différent, question d'exemplarité | FR-017 |
| énoncé différent de celui de la question | FR-009 |
| `reviewed` sans les trois relectures acceptées, ou sans la relecture extérieure pour le pilote | FR-016, FR-017 |
| relecteur inconnu, égal à l'auteur ou présent dans deux rôles | FR-016 |
| fait sans source, sans date, ou dont la source n'est pas sur un domaine institutionnel déclaré | FR-005 |
| valeur sans unité, périmètre ou année | FR-005 |
| avis de plus de 25 mots, ou plus long que 1,4 fois l'autre | FR-006 |
| avis avec moins de deux documents, ou sans document de défenseurs | FR-010 |
| source sur un domaine agrégateur | FR-011 |
| plus de 80 mots en tout | expérience de la spec |
| nom d'un candidat ou d'un parti du corpus, mot « sondage » | FR-008 |
| `situation` et `infographic` présents ensemble, ou absents tous les deux | expérience de la spec |
| évolution sans période justifiée ; comparaison de pays hors de la liste commune | FR-012 |
| objet absent de la bibliothèque, plus de cinq chiffres (sept pour une comparaison de pays), équivalent texte absent | FR-013 |
| valeurs qui ne se comparent pas entre elles dans un dessin à l'échelle, ou plus de 30 objets par groupe | FR-013 |
| extrait introuvable dans le document enregistré, valeur absente de l'extrait, calcul faux | FR-005 |
| fichier publié qui ne suit pas le corpus | FR-017 |

### Avertissements

| Cas | Exigence |
|---|---|
| `checkedAt` ou année d'une donnée de plus de douze mois : « à revérifier » | US3 |
| qualificatif d'ampleur (« massif », « ambitieux »…) ou mot écarté par la charte | FR-008 |
| explication d'une question retirée | cas limite de la spec |
| nom de domaine nouveau pour un document de défenseurs | relecture |

Une donnée annuelle dont l'année suivante n'est pas encore parue reste à jour : l'avertissement cesse quand `checkedAt` est récent et que le dossier note l'absence de donnée plus récente (`latestAvailable: true` sur le fait).

La date du jour est fournie à la règle. Les tests la fixent.

## Tests attendus

- Un test par ligne des deux tableaux.
- Les trois explications orientées de `data/fixtures/explications-orientees/` : la règle refuse l'année de départ non justifiée. Le chiffre isolé et l'avis affaibli passent la règle et doivent être refusés par les relecteurs ; le dossier de relecture consigne leur réponse.
- Publication à blanc avec `democratie-referendum-tous-sujets`, active mais absente des versions : acceptée. Même contenu rattaché à `democratie-champ-referendum-inchange` : refusé, l'énoncé diffère.
- `public/data/versions/` et `versions.json` ne changent pas.
