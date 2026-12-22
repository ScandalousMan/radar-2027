# Contrat : vote et groupe dans le fichier détail (014 US2, lot C)

## Corpus

Une source dont l'URL est une page de scrutin de l'Assemblée (`/dyn/<législature>/scrutins/<numéro>`, `www.` ou `questions.`, ancre admise) peut porter un bloc `vote`, écrit par `pnpm data:votes annotate` depuis l'archive officielle :

```yaml
vote:
  candidate: delphine-batho      # seul candidat de la source à avoir voté
  object: "l'ensemble de la proposition de loi …"   # titre officiel du scrutin
  sense: pour                    # pour | contre | abstention ; jamais non votant
  corrected: true                # facultatif : mise au point déposée ensuite
  group: PO845439                # groupe d'alors, identifiant officiel
  split: { pour: 33, contre: 0, abstention: 0 }
```

Numéro et législature viennent de l'URL, la date de `publishedAt` (au jour près). Les noms de groupes sont dans `data/corpus/groupes-parlementaires.yaml` (`id`, `legislature`, `name`, `verifiedOn` : page de scrutin officielle où l'identifiant est relié au nom).

Règle `VOTE-SRC` : bloc seulement sur une page de scrutin de l'Assemblée, candidat cité par la source, date au jour près, groupe connu et de la même législature ; table sans doublon, vérifiée sur un scrutin de la bonne législature. `pnpm data:votes annotate --check` compare les blocs à l'archive locale (SC-001).

## Publié

`public/data/versions/<n>/candidates/<id>.json`, `sources[<id>].vote`, facultatif, présent seulement si `vote.candidate` est le candidat du fichier :

```ts
type PublishedVote = {
  legislature: number;
  number: number;
  object: string;
  sense: 'pour' | 'contre' | 'abstention';
  corrected?: true;
  group: { name: string; pour: number; contre: number; abstention: number };
};
```

Rien n'est ajouté à `main.json` : le score, les rangs et la couverture n'en dépendent pas (FR-008, SC-003, test `build.test.ts`).

## Interface

`VoteContext` (`src/ui/VoteContext`) : numéro, législature, date, objet, sens du vote, mise au point éventuelle, nom et répartition du groupe, puis la mention « Le vote du groupe est donné comme contexte : il n'entre pas dans le calcul de proximité. » Rendu sous la source dans `PositionEvidence` (fiche et comparaison des résultats) et dans `PositionCard` (méthodologie). Chaînes : `ui.voteContext.*`.
