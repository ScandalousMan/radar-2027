# Contrat — modèle d'affichage (`src/lib/results`)

## `place.ts` (nouveau)

```ts
function placeView(data: ReadyData): PlaceView | null;
function crossView(view: PlaceView, subjects: readonly ThemeKey[]): CrossView;
function placeSheet(view: PlaceView, candidateId: string, subjects: readonly ThemeKey[], axisKey: ThemeKey | null): PlaceSheetView;
```

`placeView` renvoie `null` en mode court.

```ts
type PlacePosition = { value: Ratio; at: number; side: SideOf } | null;   // `at` : dessin seulement
type PlaceAxis = { key: ThemeKey; label: string; priority: boolean };
type PlaceSubject = PlaceAxis & {
  terms: { negative: string; positive: string };
  respondent: PlacePosition;
  blocked: 'respondent-unknown' | null;
};
type PlaceCandidate = {
  candidateId: string; name: string; withdrawn: boolean;
  rank: number | null; percent: number | null;          // `null` : non classé
  agreements: readonly (number | null)[];               // alignés sur `axes`
  positions: readonly PlacePosition[];                  // alignées sur `subjects`
  gapCauses: readonly (GapCause | null)[];              // alignées sur `subjects`
};
type PlaceView = {
  axes: readonly PlaceAxis[];
  subjects: readonly PlaceSubject[];                    // même ordre que `axes`
  candidates: readonly PlaceCandidate[];                // classés par rang, puis non classés
  bestByAxis: readonly (readonly string[])[];
};
type CrossView = {
  subjects: readonly ThemeKey[];
  respondent: readonly number[];
  placed: readonly { candidateId: string; at: readonly number[] }[];
  unknown: readonly string[];
  closest: readonly string[];
};
type PlaceSheetView = Pick<PlaceCandidate, 'candidateId' | 'name' | 'withdrawn' | 'rank' | 'percent'> & {
  rows: readonly (PlaceAxis & {
    terms: PlaceSubject['terms'];
    respondent: PlacePosition; candidate: PlacePosition;
    agreement: number | null; gapCause: GapCause | null;
  })[];
};
```

Règles : [data-model.md](../data-model.md) § 6 à 8. Ces fonctions projettent et traduisent des
identifiants ; toute formule vient de `@/core`.

## `place-selection.ts` (nouveau)

```ts
function initialPlaceSelection(view: PlaceView): PlaceSelection;
type PlaceAction =
  | { type: 'toggleCandidate'; candidateId: string }
  | { type: 'toggleSubject'; subject: ThemeKey }
  | { type: 'showOverview'; overview: 'column' | 'top' };
type PlaceRefusal = 'limit' | 'last' | 'subjects-full' | 'blocked';

/** `blocked` : sujets non croisables, tirés de `PlaceView.subjects`. */
function placeSelectionReducer(state: PlaceSelection, action: PlaceAction, blocked: readonly ThemeKey[]): PlaceSelection;
function refusalOf(state: PlaceSelection, action: PlaceAction, blocked: readonly ThemeKey[]): PlaceRefusal | null;
```

Une action refusée renvoie le même objet d'état. L'interface lit `refusalOf` pour désactiver et expliquer.

## `view-model.ts` (étendu)

```ts
function radarView(data: ReadyData, ids: readonly string[], slots?: readonly SeriesSlot[]): RadarView | null;
```

Sans `slots`, comportement identique à aujourd'hui. Avec `slots`, chaque série garde son emplacement et
les séries sont triées par emplacement. Fiche et comparaison n'en passent pas.

## `pole-terms.ts` et `pole-terms.fr.json` (nouveaux)

```ts
function poleTermsOf(theme: BankTheme): { negative: string; positive: string };
```

## Ce qui ne change pas

`scoreCandidates`, `resultsView`, `candidateSheet`, `comparisonView`, codec, lien de partage, `ViewState` et
événements de mesure.
