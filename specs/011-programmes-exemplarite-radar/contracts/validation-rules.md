# Contrat — règles de validation et contrôles de publication (011)

Deux familles :

- **Règles de `data:validate`** (CI) : fonctions du dépôt seul, sans horloge ; chacune a un fichier
  `scripts/data/lib/rules/<CODE>.ts`, des tests et une fixture de violation
  `data/fixtures/violations/<CODE>/`.
- **Contrôles de `data:publish`** : dépendent de la date de publication ; la publication est refusée
  avec un message par violation, rien n'est écrit.

## Règles de `data:validate`

| Code | Exigence | Échoue quand |
|---|---|---|
| `PERIM` | FR-002 | revues non triées ou `id` dupliqué ; `period.from` ≠ `to` précédent ; `journal` ou `source` inconnus ; revue arbitrée avec un élément sans `decision` ; `programmes` ne couvre pas exactement les déclarés à la date `to` |
| `PROG` | FR-004, FR-007 | candidat `declared` sans `programme` ; `published` sans `source` de `kind: programme`, `publishedAt` ou `scope` ; `publishedAt` > `checkedAt` ; `checkedAt` antérieur au `period.to` de la dernière revue arbitrée ; matrice `data/recherche/programmes/<id>.yaml` dont la `source` diffère de `programme.source` ou dont une entrée `traite` n'a ni `locator` ni `quote` |
| `EXEM-SCHEMA` | FR-009, FR-012 | élément non conforme au schéma ; plus d'un thème `kind: exemplarite` ; candidat inconnu ou différent du nom du fichier ; `reviewed` sans champs de relecture ; `reviewedHash` périmé (comme les positions) |
| `EXEM-STAGE` | FR-010, FR-016 | incohérence catégorie × stade (data-model § 7) ; `soutien_condamne` sans `support` ; `outcome` sur une `condamnation_definitive` |
| `EXEM-ACT` | FR-011, FR-016, définition « fait judiciaire » | aucune source `decision` ou `communique_officiel` et moins de deux sources `presse` de domaines enregistrables distincts ; `enquete_annoncee` ou `information_judiciaire` sans `officialAnnouncement`, ou annonce appuyée sur une source `presse` sans `quote` ; `support.supported.source` qui n'est pas une `decision` ; source d'un élément d'un autre `kind` que `fait_judiciaire` ; source `fait_judiciaire` citée par une position ; domaine agrégateur (`SRC-AGGREGATOR`) |
| `EXEM-QUESTION` | FR-015, principe I | moins de 6 questions actives ; question à plusieurs thèmes ; `criterion` vide ; équilibre des polarités < `polarityMin` ; check-list de neutralité incomplète ; `principle` absent |

Les règles existantes s'appliquent aussi aux nouveaux fichiers : `ID-UNIQUE`, `REF-EXISTS`,
`SRC-AGGREGATOR`, `RECH-JOURNAL` (journaux de revue et d'Exemplarité), `RECH-SIGNAL` (signalements
de divergence).

Ce que la validation ne peut pas vérifier et qui reste à la relecture humaine : l'exactitude de la
qualification par rapport à la décision, l'identité de la personne (homonymie), l'absence
d'amnistie ou de réhabilitation, le caractère neutre de la formulation d'un `principle`.

## Contrôles de `data:publish`

| Code | Exigence | Refuse quand |
|---|---|---|
| `PERIM-FRESH` | FR-003, SC-001 | aucune revue arbitrée, ou `publishedAt` − `arbitratedAt` de la dernière > 30 jours |
| `PROG-PRIORITY` | FR-006, SC-002 | candidat au programme publié dont une question `traite` de la matrice n'a pas de position `reviewed` d'`evidence: programme` ; candidat au programme publié sans matrice |
| `EXEM-FRESH` | FR-012 | élément publiable dont `verifiedAt` < `period.to` de la dernière revue arbitrée |
| `EXEM-JOURNAL` | FR-013, SC-003 | candidat déclaré sans journal `completed` de `scope.themes: [exemplarite]` daté au plus tôt de `period.from` de la dernière revue arbitrée |
| `EXEM-LEGAL` | R16 | première publication d'un bloc `exemplarity` sans fichier `data/relectures/*-exemplarite-juridique.md` |

`data:publish` publie `selectionRules: 4` et le bloc `exemplarity` dès qu'un thème `exemplarite` actif
avec au moins 6 questions actives existe ; sinon il publie en règles 3 sans bloc (incréments 1 et 2
publiables seuls).

## Commande `pnpm data:perimetre`

```text
pnpm data:perimetre propose [--date YYYY-MM-DD]   # ajoute le squelette de la revue suivante (non arbitrée)
pnpm data:perimetre report                         # âge de la dernière revue arbitrée, cas incertains ouverts,
                                                   # programmes à revérifier, candidats sans journal d'Exemplarité
```

`propose` : `period.from` = `to` de la dernière revue ; `items` pré-remplis à partir des statuts de
`data/recherche/personnalites.yaml` observés dans la période ; `programmes` pré-rempli d'une ligne
par déclaré (`result` à renseigner). Code de sortie non nul si une revue non arbitrée existe déjà.

## `data:review` (étendu)

Relit aussi `data/corpus/exemplarite/*.yaml` (mêmes champs de relecture, même calcul de
`reviewedHash`) ; affiche la mention « vérifier : identité, stade actuel, absence d'amnistie » avant
chaque élément.
