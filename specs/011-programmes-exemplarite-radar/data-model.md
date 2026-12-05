# Data Model — 011 Programmes publiés, thème Exemplarité et rendu en radar

Entités nouvelles ou étendues. Les entités de 002 à 010 non citées sont inchangées. Les formats
exacts des fichiers sont dans [contracts/corpus-files.md](contracts/corpus-files.md) et
[contracts/published-dataset.md](contracts/published-dataset.md).

## 1. Candidat (étendu, `data/corpus/candidates.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `programme.status` | `published` \| `not_published` | obligatoire pour `status: declared` (`PROG`) |
| `programme.checkedAt` | jour | obligatoire ; ≥ date de la dernière revue arbitrée (`PROG`) |
| `programme.source` | id du registre | obligatoire si `published` ; source de `kind: programme` (`PROG`) |
| `programme.publishedAt` | jour | obligatoire si `published` ; ≤ `checkedAt` |
| `programme.scope` | `full` \| `partial` | obligatoire si `published` (cas limite « programme partiel ») |
| `programme.history` | liste `{ status, at, source?, note }` | ajout en fin seulement ; trace les changements de statut |

Transitions : `not_published → published` (programme détecté par une revue) ;
`published → published` avec nouvelle source (nouvelle édition, entrée d'historique).
`published → not_published` interdit sauf retrait public du document (entrée d'historique avec note).

## 2. Revue de périmètre (nouveau, `data/corpus/revues-perimetre.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `id` | `YYYY-MM-DD` | unique, ordre croissant (`PERIM`) |
| `period` | `{ from, to }` | `from` = `to` de la revue précédente (`PERIM`) |
| `author` | contributeur | `claude` en général |
| `journal` | id de journal 008 | existe (`PERIM`) |
| `items[]` | `{ person, kind: declaration \| withdrawal \| uncertain, at, source, decision? }` | `source` existe ; `decision` = `{ by, at, outcome: accepted \| rejected \| deferred, note }` |
| `programmes[]` | `{ candidate, result: unchanged \| detected \| updated \| withdrawn, source?, checkedAt }` | un par candidat déclaré à la date `to` (`PERIM`) |
| `arbitratedAt` / `arbitratedBy` | jour / contributeur | présents quand tous les `items` ont une `decision` ; une revue non arbitrée ne compte pas pour la fraîcheur |

États : `proposée` (squelette de `data:perimetre propose`) → `instruite` (journal et éléments sourcés)
→ `arbitrée` (`arbitratedAt`). Un `deferred` reste listé comme cas incertain dans la revue suivante.

## 3. Matrice de relevé d'un programme (nouveau, `data/recherche/programmes/<candidat>.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `candidate`, `source` | ids | `source` = `programme.source` du candidat |
| `journal` | id de journal 008 | existe |
| `questions[]` | `{ question, status: traite \| non_traite, locator?, quote? }` | couvre toute la banque cœur et la banque active à la date du relevé ; `traite` exige `locator` et `quote` |

Utilisée par `PROG-PRIORITY` (publication) : `traite` ⇒ position relue `evidence: programme`.

## 4. Position (étendue, `data/corpus/positions/<candidat>.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `divergence` | `{ previous: { value, evidence, sources[] }, note, signal }` | facultatif ; seulement si `evidence: programme` et valeur différente de `previous.value` ; `signal` = id de signalement 008 |

La position précédente n'est pas conservée ailleurs que dans `divergence` et l'historique git.

## 5. Thème (étendu, `data/corpus/themes.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `kind` | `politique` (défaut) \| `exemplarite` | au plus un thème `exemplarite`, id `exemplarite` (`EXEM-SCHEMA`) |

Un thème `exemplarite` n'a pas d'`axis` (pas d'échelle politique) et n'est jamais publié dans
`main.json.themes`.

## 6. Question d'Exemplarité (nouveau, `data/corpus/questions/exemplarite.yaml`)

Champs d'une question 002 (`id`, `text`, `themes: [exemplarite]`, `polarity`, `status`, check-list de
neutralité, relecture), sans `subject` ni `discriminant`, plus :

| Champ | Type | Règle |
|---|---|---|
| `criterion.categories` | liste non vide de catégories (§ 7) | `EXEM-QUESTION` |
| `criterion.domains` | liste non vide de domaines (§ 7) ou `all` | `EXEM-QUESTION` |
| `principle` | texte court | reformulation neutre de l'exigence, affichée dans la rubrique (« l'inéligibilité des personnes condamnées pour atteinte à la probité ») |

Contraintes de thème : ≥ 6 questions actives ; équilibre des polarités ≥ `thresholds.polarityMin`
(`EXEM-QUESTION`) ; une question d'Exemplarité n'a qu'un thème.

**Exigence exprimée** (dérivée, § 10) : réponse `a` et polarité `p` ; exigence si
`sign(p) · a ≥ 1` ; intensité `|a|` (1 = importante, 2 = très importante).

## 7. Élément d'exemplarité (nouveau, `data/corpus/exemplarite/<candidat>.yaml`)

| Champ | Type | Règle |
|---|---|---|
| `id` | `<candidat>-exe-NNN` | unique (`ID-UNIQUE`) |
| `candidate` | id | candidat du registre ; = nom du fichier |
| `category` | `condamnation_definitive` \| `procedure_en_cours` \| `soutien_condamne` | |
| `stage` | voir ci-dessous | obligatoire sauf `soutien_condamne` ; cohérence `EXEM-STAGE` |
| `outcome` | `relaxe` \| `acquittement` \| `non_lieu` \| `classement` \| `prescription` \| `infirmation` | facultatif ; présent ⇒ élément clos, jamais publié |
| `domain` | `probite` \| `financement_politique` \| `fiscal` \| `atteinte_personnes` \| `expression` \| `autre` | |
| `qualification` | texte | qualification exacte selon la décision ou l'acte, sans reformulation |
| `court` | texte | juridiction ou parquet |
| `date` | date à précision | date de l'acte ou de la décision |
| `sentence` | texte | facultatif ; peine prononcée, telle que dans la décision (dont exécution provisoire) |
| `officialAnnouncement` | `{ by: parquet \| juridiction, at, source, quote? }` | obligatoire pour `enquete_annoncee` et `information_judiciaire` (`EXEM-ACT`) |
| `support` | `{ quote, quoteSource, at, supported: { name, qualification, court, date, source } }` | obligatoire pour `soutien_condamne` |
| `sources[]` | `{ source, nature: decision \| communique_officiel \| presse }` | attestation `EXEM-ACT` ; sources de `kind: fait_judiciaire` |
| `status` | `draft` \| `reviewed` | seuls les `reviewed` sans `outcome` sont publiés |
| `author`, `authoredAt`, `reviewer`, `reviewedAt`, `reviewedHash` | comme une position | relecture par adrien (`data:review` étendu) |
| `verifiedAt` | jour | ≥ dernière revue arbitrée pour être publié (`EXEM-FRESH`) |
| `history[]` | `{ at, change, note }` | changements de stade, issue ; ajout en fin |

`stage` : `enquete_annoncee`, `information_judiciaire`, `mise_en_examen`, `renvoi`,
`condamnation_premiere_instance`, `condamnation_appel`, `condamnation_definitive`.

**Force** (dérivée, jamais saisie) : `condamnation_definitive` → `forte` ; `procedure_en_cours`,
`soutien_condamne` → `faible`.

**Cohérence `EXEM-STAGE`** : `condamnation_definitive` ⇔ `stage: condamnation_definitive` ;
`procedure_en_cours` ⇒ tout autre stade ; `soutien_condamne` ⇒ pas de `stage`.

Transitions (chacune avec une entrée `history` et un nouveau `verifiedAt`) :

```text
enquete_annoncee → information_judiciaire → mise_en_examen → renvoi
  → condamnation_premiere_instance → condamnation_appel → condamnation_definitive
                                                          (catégorie → condamnation_definitive)
tout stade de procédure → outcome (élément clos, retiré de la publication)
condamnation_definitive → amnistie / réhabilitation : élément supprimé du fichier (R9)
soutien_condamne → personne soutenue relaxée en appel : outcome = infirmation
```

Jamais enregistré : une condamnation déjà amnistiée, réhabilitée ou effacée ; un fait visant une
personne morale sans condamnation personnelle du candidat ; un fait dont l'identité n'est pas établie
par la source (homonymie).

## 8. Source (étendue, `data/corpus/sources/`)

`kind` accepte `fait_judiciaire` en plus des trois niveaux de preuve. Une position ne peut citer une
source `fait_judiciaire` ; un élément d'exemplarité ne cite que des sources `fait_judiciaire`
(`EXEM-ACT`).

## 9. Journal de recherche (008, usage étendu)

Un journal d'Exemplarité a `scope.themes: [exemplarite]`, `scope.personalities: [<candidat>]`,
`state: completed`, et des `gaps` `NOT_FOUND` quand rien n'est trouvé. Un journal de revue de
périmètre a `mode: GLOBAL_ENRICHMENT` et `scope.personalities` = déclarés + personnes examinées.

## 10. Entités dérivées (cœur, jamais stockées)

- **Sélection (règles 4)** : `{ items: SelectedQuestion[] (règles 3), exemplarity: ExemplarityQuestion[] }` ;
  ordre de présentation = `items` puis `exemplarity`.
- **Rapport d'exemplarité** : par candidat, `elements` (publiés) et `matches` (par exigence exprimée :
  question, intensité, éléments correspondants). Aucun total, aucun rang
  ([contracts/core-api.md](contracts/core-api.md)).
- **Radar** : axes (thèmes politiques ou priorités + `others`), séries (≤ 4), valeurs = `ThemeScore.percent`
  ou `null` ; repli en barres si moins de 3 valeurs non nulles pour toutes les séries.
- **Répartition par niveau de preuve** : par candidat et par thème, comptes `p` / `l` / `d` des cellules
  non nulles de `positions`.
