# Contrat — composants (`src/ui`)

Tokens seulement, textes par `next-intl` (`ui.place.*`), stories pour chaque état, clair et sombre, 320 px
(FR-022).

## `CandidatePlace` : la section

```ts
type CandidatePlaceProps = {
  view: PlaceView;
  selection: PlaceSelection;
  radar: RadarView | null;                // null : aucun candidat affiché n'a trois axes calculables
  cross: CrossView | null;                // null sans sujet choisi
  refusalOf: (action: PlaceAction) => PlaceRefusal | null;   // état et sujets bloqués déjà liés
  sheetOf: (candidateId: string, axisKey: ThemeKey | null) => PlaceSheetView;   // sujets choisis déjà liés
  onSelectionChange: (action: PlaceAction) => void;
  loadScene?: () => Promise<SceneModule>; // remplacé dans les tests et les stories
};
```

Les types viennent de `@/lib/results/types` par `import type`, comme dans `ExemplarityPanel` : aucune copie dans
`src/ui`. Les calculs restent dans `ResultsApp` et `src/lib/results`.

De haut en bas : phrase de lecture (FR-017, `aria-live="polite"`), sujets, choix « Colonne / Vue du
dessus », candidats, scène ou radar ou tableau, légende, positions inconnues, tableau repliable.

- **Sujets** : boutons `aria-pressed`, sujets clés d'abord avec une étoile. Sujet non croisable ou
  quatrième sujet : `aria-disabled` et raison reliée par `aria-describedby`.
- **Candidats** (FR-009, FR-010) : boutons `aria-pressed` dans l'ordre du classement, « 3 sur 4 au plus ». Rangée
  défilante sur petit écran. Repère des affichés : `SeriesMark` avec le radar ou un tableau seul ; pastille ronde
  de la même couleur quand la scène est affichée, car le losange y désigne le répondant.
  Masqués à un sujet **seulement** quand la scène est affichée, car les noms des lignes jouent alors ce rôle : ce
  sont de vrais boutons `aria-pressed`, avec les mêmes refus, y compris pour un classé à position inconnue.
- **Légende** (FR-017) : seulement les signes de la vue affichée.

  | Vue | Signes expliqués |
  |---|---|
  | Colonne | liseré « Vous : accord complet », point plus gros (accord le plus élevé), étoile, pointillé, motif de trait par candidat |
  | Vue du dessus | étoile et pointillé, en plus de la légende propre au radar |
  | Vues croisées | losange « Vous », point plus gros et nom du plus proche, étoile, candidats non classés (à deux et trois sujets) |

- **`radar` nul** : `RadarTable`, déplié, remplace le radar, avec « Trop peu de sujets calculables pour tracer le
  radar de ces candidats. » Ses séries viennent de `view` et de `selection`, comme sous la colonne.
- **Phrases** : l'accord pour la colonne et la vue du dessus, les positions pour les vues croisées.

## `PlaceScene` : la scène

```ts
type SceneModule = { createScene(canvas: HTMLCanvasElement, options: SceneOptions): SceneHandle };
type SceneOptions = {
  colors: SceneColors;                    // lues dans les tokens, jamais écrites ici
  reducedMotion: boolean;
  onPick(point: PointRef | null): void;   // null : clic dans le vide
  onHover(point: PointRef | null): void;
  onFrame(project: (p: Vec3) => { x: number; y: number }): void;  // place les textes HTML
  onLost(): void;
};
type SceneHandle = {
  setModel(model: SceneModel): void;
  setColors(colors: SceneColors): void;
  setReducedMotion(reduced: boolean): void;   // préférence suivie en direct
  rotate(direction: 'left' | 'right' | 'up' | 'down'): void;
  recenter(): void;
  setActive(active: boolean): void;       // section à l'écran ou non
  dispose(): void;
};
```

- `layout.ts`, pur et sans three.js : `PlaceView` + sélection + `CrossView | null` → `SceneModel` (points, tracés,
  repères). Accord `a` : point à `a / 100` du rayon. Position `p` : point à `p` de la demi-arête.
- `engine/` est le seul dossier à importer `three` ; une règle ESLint l'impose.
- `<canvas aria-hidden>` ; les textes sont du HTML superposé, masqué aux lecteurs d'écran quand le tableau
  dit la même chose. Exception : les noms des lignes à un sujet, qui sont des boutons.
- Candidats : points **ronds**, quel que soit l'emplacement. Un candidat affiché porte toujours son nom dans la
  scène ; les autres sont en `--color-fg-muted`, atténués.
- Vue à un sujet : chaque ligne a au moins `--place-row-height` ; le cadre grandit si les lignes dépassent
  `--place-scene-height`.
- Points au clavier : boutons `data-place-point="<candidat>/<axe>"` et `data-value`, un seul arrêt de
  tabulation, `pointer-events: none` (research R9). Sur la vue du dessus, la même rangée est placée d'après les
  `[data-point="<emplacement>/<axe>"]` du radar visible ; l'emplacement donne le candidat par `selection.shown`. Un
  clic sur le radar active le point le plus proche à 12 px au plus.
- Taille : un point plus gros désigne uniquement FR-007 ou FR-015. Le survol épaissit un contour, sans
  changer la taille.
- Répondant (FR-005, FR-016) : liseré `--color-you` au bord de la colonne ; losange plat dans les vues croisées. Ni halo,
  ni trait vers un candidat, ni graduation, ni « neutre » (FR-014).
- `dispose` libère géométries, matériaux, textures et contexte.

## `PlaceSheet` : la fiche

```ts
type PlaceSheetProps = {
  sheet: PlaceSheetView;
  slot: SeriesSlot | null;                // null : candidat non affiché, en --color-fg-muted
  anchor: { x: number; y: number } | null; // null : pas de point dessiné, fiche en bas du cadre
  onClose: () => void;
};
```

`role="dialog"`, non modale, nommée par le candidat. Au-dessus de 640 px, à côté du point ; en dessous, ou sans
point dessiné, en bas du cadre. Losange pour le répondant, point rond pour le candidat. Fermeture : bouton de 44 px, Échap, clic ailleurs dans la scène. Aucune valeur chiffrée de
position ; l'accord est en pourcentage. Accord bien plus
faible que la proximité (FR-019), selon la cause : « Des réponses opposées se compensent dans cette moyenne. » ou
« L'accord compte aussi des questions liées à d'autres sujets. » ou « Votre position compte aussi des questions où
celle de {nom} est inconnue. » Position inconnue du candidat : « Trop peu de positions connues pour situer {nom} sur
ce sujet. » ; du répondant : « Trop peu de réponses pour vous situer sur ce sujet. »

Le côté de chaque position est écrit en toutes lettres pour les lecteurs d'écran (FR-020).

## `PositionTable` : vues croisées en tableau

```ts
type PositionTableProps = { view: PlaceView; cross: CrossView; onOpen?: (candidateId: string) => void };
```

Une ligne pour le répondant, puis une par candidat (classés par rang, puis non classés). Par sujet : côté
en toutes lettres et accord, ou « position inconnue ». Le plus proche est signalé par du texte. Un bouton
par ligne ouvre la fiche, y compris sans scène. Sous 640 px, blocs par candidat.

## `RadarChart` (étendu)

`RadarTable({ axes, series })` est extrait et exporté. Rendu de `RadarChart` inchangé (instantané).

## Tokens (`tokens.css`)

`--color-you` est ajouté et `--color-series-1` à `4` changent de valeur : tableau de la recherche, R7. Sujets
clés : `--color-accent` ; autres sujets : `--color-fg`. La page « Fondations/Tokens » décrit la nouvelle
palette.

`--place-scene-height` : hauteur réservée du cadre ; `--place-row-height` (2rem) : hauteur minimale d'une ligne à un
sujet. Tous deux dans `:root`. `tokens.test.ts` vérifie, dans les
deux thèmes, le contraste (≥ 3) sur `bg` et `surface` et l'écart de chaque paire des sept couleurs :
vision normale ≥ 15, protanopie et deutéranopie ≥ 8, tritanopie ≥ 6. Daltonismes simulés par le modèle de Machado et
al. (2009), sévérité 1 (R7).

## Vues

- **Résultats, mode complet** : la section remplace le radar des trois premiers, sous le classement.
- **Résultats, mode court** : radar des trois premiers inchangé, titre et texte compris.
- **Méthodologie** : sous « Lire un radar », partie « Votre place parmi les candidats » (FR-025) : lecture
  de la colonne, formule, différence entre position et accord, règle du plus proche, exemple chiffré.
