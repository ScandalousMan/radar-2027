# Contrat — composants et vues (011)

Composants du design system (`src/ui`), tokens seulement, stories couvrant chaque état, a11y sans
violation critique, clair et sombre, 320 px (principe IV). Toutes les chaînes par `next-intl`.

## `RadarChart` (nouveau)

```ts
type RadarAxis = { key: string; label: string; priority: boolean };
type RadarSeries = { slot: 1 | 2 | 3 | 4 | 5; name: string; values: (number | null)[] };  // 0 … 100, alignées sur axes

type RadarChartProps = {
  axes: RadarAxis[];          // 3 à 24
  series: RadarSeries[];      // 1 à 4
  summaryId: string;          // id du résumé textuel (aria-labelledby)
  tableId: string;            // id du tableau équivalent (aria-describedby)
};
```

- Ne calcule aucune proximité : affiche les valeurs reçues (FR-021).
- Cercles 25/50/75/100 %, libellés d'axe ; axe prioritaire en gras avec repère.
- `null` : pas de point, segments adjacents en pointillé, libellé suivi de « données
  insuffisantes ».
- Séries : trait plein / tirets / pointillés / tiret-point, points cercle / triangle / carré /
  losange, couleurs `--color-series-1…4` (jamais de couleur de parti).
- Sous 480 px de large et au-delà de 8 axes : numéros d'axe et légende numérotée.
- `<figure>` ; SVG `role="img"`, `aria-labelledby={summaryId}`, `aria-describedby={tableId}` ;
  non focalisable (l'information est dans le résumé et le tableau).
- Stories : 1 série 18 axes, 4 séries, axes nuls, mode court (5 axes dont « Autres thèmes »),
  320 px, sombre.
- Test : les valeurs tracées (coordonnées inverses) égalent les valeurs du tableau (SC-006).

Repli (FR-020) : la vue n'instancie pas `RadarChart` quand moins de 3 axes ont une valeur non nulle
pour au moins une série ; elle affiche `ThemeScoreList` (un candidat) ou `ComparisonTable`.

## `ComparisonTable` / `SeriesMark` (étendus)

`slot: 1 | 2 | 3 | 4 | 5` ; 4e marque (losange) ; `MAX_COMPARED` = 4. L'ajout d'un 5e candidat est refusé
avec annonce (`compare.limit`, message existant).

## `ExemplarityPanel` (nouveau)

```ts
type ExemplarityPanelProps = {
  mode: 'results' | 'sheet';
  candidates: CandidateExemplarityView[];   // un seul en mode 'sheet'
  requirements: { principle: string; intensity: 1 | 2 }[];
  blockUnanswered: boolean;
  onAnswerBlock?: () => void;               // reprise du questionnaire sur le bloc
};
```

- Titre « Exemplarité » et phrase permanente : « Cette rubrique n'entre pas dans le calcul de
  proximité. »
- Par candidat : éléments groupés par catégorie, avec qualification, juridiction, date, stade, peine,
  sources (lien), date de vérification, badge de force (« évidence forte » / « évidence faible »),
  sans couleur d'alerte connotée (tokens neutres).
- Toute `procedure_en_cours` porte la mention « Présumé innocent : aucune condamnation définitive. »
  (SC-004, test).
- Sans élément : « Aucun fait judiciaire relevé à la date du JJ/MM/AAAA. »
- Exigences exprimées : « Vous avez jugé [important / très important] : [principe]. » puis, par
  candidat, les éléments correspondants ou « aucun fait relevé pour ce critère ».
- Bloc non répondu : faits seuls et bouton « Répondre aux questions d'Exemplarité ».
- Mode `results` : candidats en ordre alphabétique, repliables (`<details>`), jamais d'indicateur dans
  le classement.
- Stories : sans fait, condamnation définitive, procédure en cours, soutien, exigences avec et sans
  correspondance, bloc non répondu, 320 px, sombre.

## `PositionCard` (étendu)

Si `divergence` : encadré « Position antérieure divergente » avec valeur, niveau, sources et note.

## Vues

- **Questionnaire** : après la dernière question politique, si la banque est en règles 5, écran
  « Questions d'Exemplarité (facultatif) » : explication (hors score), boutons « Répondre » et « Voir
  mes résultats ». Les questions du bloc utilisent `QuestionCard` ; la barre de progression indique le
  bloc séparément.
- **Résultats, fiche d'un candidat** : radar puis `ThemeScoreList` (tableau équivalent), indicateur
  « programme publié le … » (lien) ou « programme non publié (vérifié le …) », répartition des
  positions par niveau de preuve (globale et par thème), puis `ExemplarityPanel` mode `sheet`.
- **Résultats, comparaison** : radar superposé (2 à 4) puis `ComparisonTable`.
- **Résultats, page principale** : section `ExemplarityPanel` mode `results` après le classement,
  séparée par un titre de niveau 2.
- **Méthodologie** : périmètre (date de la dernière revue, déclarés, retirés), statut des programmes,
  niveaux de preuve, règles de l'Exemplarité (catégories, sources admises, retrait, présomption
  d'innocence, confrontation par critère avec exemples), lecture des radars (FR-022).
- **Méthodologie › candidat** : statut de programme, répartition, divergences.
