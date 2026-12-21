# Rituel hebdomadaire — 30 minutes

Chaque semaine après l'ouverture (FR-016, SC-006), chronomètre lancé. Ce qui ne tient pas dans les
30 minutes (recherche, correction, relecture) est **lancé** pendant le rituel et fini à part. Tout
signalement est trié en moins de 7 jours.

## 1. Relever les indicateurs (5 min)

Suivre [indicateurs.md](indicateurs.md) et ajouter la ligne de la semaine au relevé. Noter
l'alerte si le quota Umami dépasse 80 000 événements dans le mois.

## 2. Trier (10 min)

```bash
gh issue list --label a-trier
```

Lire aussi la boîte radar.presidentielle.2027@gmail.com (signalements par e-mail, commentaires du
micro-feedback). Un signalement reçu par e-mail qui met une position en cause est recopié en ticket,
sans nom ni adresse.

Pour chaque ticket, une étiquette de tri et le retrait de `a-trier` :

| Étiquette | Cas |
|---|---|
| `erreur-position` | la valeur affichée contredit la source, ou une source plus récente la contredit |
| `source-manquante` | source absente, morte ou insuffisante |
| `formulation` | énoncé, glossaire ou texte ambigu |
| `bug` | le site se comporte mal |
| `hors-perimetre` | opinion sans source, demande hors du projet |

```bash
gh issue edit <numéro> --add-label erreur-position --remove-label a-trier
```

**Garde-fous** :

- **Données personnelles** saisies dans un ticket : les masquer tout de suite en modifiant le texte,
  puis supprimer l'ancienne version dans l'historique des modifications du ticket. Ne jamais les
  recopier ailleurs.
- **Propos injurieux** : ne pas répondre sur le fond ; masquer ou supprimer le contenu et fermer en
  `hors-perimetre`. Un commentaire injurieux reçu par e-mail n'est ni publié ni transféré.
- **Campagne orientée** (beaucoup de tickets du même sens) : le volume n'est pas une preuve. Les
  regrouper, ne les traiter qu'une fois, sur la seule source. Aucun retour ne pondère un score.

## 3. Décider (5 min)

Chaque ticket reçoit un commentaire d'une ligne : la décision et son motif.

- Fondé, à corriger → garder ouvert, passer à l'étape 4.
- Non fondé (pas de source vérifiable, hors périmètre) → fermer comme « not planned ».

```bash
gh issue close <numéro> --reason "not planned" --comment "<motif>"
```

## 4. Corriger (lancement : 5 min)

Une position ne change **que** par la chaîne habituelle (constitution, Principe I) :

1. vérifier la source par la recherche 008 (skill `french-political-source-research`) : la preuve et
   son journal entrent dans `data/recherche/`, jamais directement dans une position ;
2. si la preuve le justifie, modifier la position dans `data/corpus/positions/` : elle repasse en
   `draft` ;
3. relire par une personne différente de l'auteur :

```bash
pnpm data:review <candidat> <question> --by <contributeur>
```

4. ouvrir une pull request de données, distincte de tout changement de code, qui ferme le ticket
   (`Closes #<numéro>`).

Un bug ou une formulation suit le circuit normal du code ou des questions.

## 5. Publier et tenir le journal (5 min)

S'il y a des données corrigées, après fusion, sur `main` à jour, simuler d'abord avec la
couverture minimale de la version en ligne (`minQuestionCoverage` de son `main.json`, 8 en v6). Sans
cette option, le script prend le plus petit minimum possible et change la banque de questions.

```bash
pnpm data:publish --dry-run --min-coverage 8
```

Si les différences sont les seules attendues (effacer les rapports `data/reports/couverture-v<n>.*`
si on renonce), publier :

```bash
pnpm data:publish --next --min-coverage 8
```

Puis ajouter à [`data/corpus/journal.yaml`](../data/corpus/journal.yaml) l'entrée de la version
(numéro et `publishedAt` de `public/data/versions.json`), avec les numéros des tickets dans
`reports`, dans la **même pull request** que la publication :

```yaml
- version: 7
  date: 2027-01-04
  summary: Une phrase.
  changes:
    - kind: position # candidat | position | question | methode | site
      text: Candidat, énoncé, ancienne et nouvelle valeur.
      reports: [12]
```

```bash
pnpm data:validate
```

La règle `JOURNAL` refuse une version publiée sans entrée. La page `/journal` se met à jour au
déploiement. Sans publication, rien à ajouter au journal.
