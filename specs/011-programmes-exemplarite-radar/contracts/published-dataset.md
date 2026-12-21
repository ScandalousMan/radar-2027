# Contrat — jeu publié (011)

Extension de `public/data/versions/<n>/main.json` et des fichiers détail
(`src/core/dataset/types.ts`). Les versions 1 à 7 sont immuables et restent lues avec leurs règles.

## `main.json`

```ts
type MainDataset = {
  // … champs existants …
  /** `5` = règles 4 + bloc d'Exemplarité en fin de sélection (011). */
  selectionRules?: 2 | 3 | 4 | 5;
  /** Présent si et seulement si `selectionRules` vaut 5 (règles 5 ⇒ `minQuestionCoverage` et `coverage` comme en règles 4). */
  exemplarity?: PublishedExemplarity;
  /** Date de la dernière revue de périmètre arbitrée (Méthodologie, FR-022). Présente à partir de la première publication 011. */
  perimeterReviewedAt?: string;
  candidates: PublishedCandidate[];
};

type PublishedCandidate = {
  id: string; name: string; party: string; status: 'declared'; coverage: number;
  /** 011 : `null` = programme non publié à `programmeCheckedAt`. */
  programme?: { publishedAt: string; url: string; title: string; scope: 'full' | 'partial' } | null;
  programmeCheckedAt?: string;
};

type PublishedExemplarity = {
  label: string;           // libellé du thème (corpus)
  description: string;
  /** Ordre canonique = ordre de présentation dans le bloc. */
  questions: {
    id: string; text: string; principle: string; polarity: '+' | '-';
    criterion: { categories: ExCategory[]; domains: ExDomain[] | 'all' };
  }[];
  /** Pour chaque candidat de `candidates`, ses éléments publiés (liste vide autorisée). */
  elements: Record<string, PublishedExElement[]>;
  /** Date de vérification commune affichée (« aucun fait relevé à la date du … ») : `verifiedAt` du journal le plus récent du candidat. */
  checkedAt: Record<string, string>;
  /** Sources citées par les éléments. */
  sources: Record<string, { url: string; title: string; publishedAt: DateWithPrecision; accessedAt: string; archiveUrl?: string }>;
};

type PublishedExElement = {
  id: string;
  category: 'condamnation_definitive' | 'procedure_en_cours' | 'soutien_condamne';
  stage?: ExStage;
  domain: ExDomain;
  qualification: string;
  court: string;
  date: DateWithPrecision;
  sentence?: string;
  officialAnnouncement?: { by: 'parquet' | 'juridiction'; at: string };
  support?: { quote: string; quoteSource: string; at: string; supported: { name: string; qualification: string; court: string; date: DateWithPrecision; source: string } };
  sources: { source: string; nature: 'decision' | 'communique_officiel' | 'presse' }[];
  verifiedAt: string;
};
```

Absents de la publication : la force (dérivée par le cœur), les éléments `draft`, les éléments avec
`outcome`, l'historique, les champs de relecture.

Contrôles de `bankFromDataset` (nouveaux codes `BankErrorCode`) :
`exemplarity-mismatch` (bloc présent sans règles 5 ou l'inverse), `exemplarity-unknown-candidate`
(clé de `elements` absente de `candidates`), `exemplarity-bad-criterion`.

## Fichiers détail `candidates/<id>.json`

```ts
type PublishedPosition = {
  // … champs existants …
  divergence?: { previous: { value: ScaleValue; level: EvidenceCode; sources: string[] }; note: string };
};
```

Les sources de `divergence.previous.sources` sont ajoutées à `sources` du fichier détail.

## Lien de partage

Format inchangé ([003 contracts/link-format.md](../../003-domaine-score-selection-codec/contracts/link-format.md)).
En règles 5, `n` = taille de la sélection politique + nombre de questions d'Exemplarité ; les réponses
du bloc suivent celles de la sélection politique, dans l'ordre de `exemplarity.questions`. Un bloc
ignoré est encodé en `unanswered`.

## Budget

`main.json` ≤ 300 Kio (`PUB-BUDGET` inchangé). Estimation du bloc : 15 à 25 Kio.
