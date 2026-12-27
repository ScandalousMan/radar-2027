// Types de la page de résultats (data-model.md § 1 à § 7, contracts/results-model.md de la 005).
// FR-001 à FR-022, FR-031 à FR-035 : états de la page, modèle d'affichage, vues historisées.
// Les entités métier (ResultState, Scoreboard, Band, …) viennent de `@/core`.
import { BANDS } from '@/core';
import type { Band, BankVersion, EvidenceLevel, ExCategory, ExDomain, ExSourceNature, ExStage, GapCause, Mode, Ratio, RejectionReason, ResultState, ScaleValue, Scoreboard, SideOf, Strength, UnrankedReason } from '@/core';
import type { QuestionnaireBank } from '@/lib/questionnaire/types';

/** Palier d'accord : lecture directe de la concordance exacte (R3). */
export type AgreementLevel = 'identical' | 'close' | 'intermediate' | 'distant' | 'opposite';

export const AGREEMENT_LEVELS: readonly AgreementLevel[] = ['identical', 'close', 'intermediate', 'distant', 'opposite'];

/** Thème de la version du lien, en ordre canonique. */
export type ResultTheme = { readonly id: string; readonly label: string; readonly index: number };

/** Données d'un résultat calculé (statut `ready`). */
export type ReadyData = {
  readonly state: ResultState;
  readonly board: Scoreboard;
  /** Version du lien (jamais la courante, sauf si c'est la même). */
  readonly bank: BankVersion;
  readonly themes: readonly ResultTheme[];
  /** Couverture publiée de chaque candidat de la version du lien (012, FR-004). */
  readonly coverage: Readonly<Record<string, number>>;
  /** Lien d'une version antérieure : date de sa version et candidats absents de la courante. */
  readonly prior: null | { readonly publishedAt: string; readonly withdrawnIds: readonly string[] };
  /** Projection de la version courante : « Modifier mes réponses » et « Refaire » (R7). */
  readonly currentBank: QuestionnaireBank;
  /** `origin + '/resultats#1.…'`, jamais de query string. */
  readonly shareUrl: string;
};

export type PageState =
  | { readonly status: 'loading' }
  | { readonly status: 'no-fragment' }
  | { readonly status: 'no-version' }
  | { readonly status: 'invalid'; readonly reason: Exclude<RejectionReason, 'unknown-bank-version'> }
  | { readonly status: 'unknown-version' }
  | { readonly status: 'error'; readonly reason: 'network' | 'invalid-data' | 'internal' }
  | { readonly status: 'ready'; readonly data: ReadyData };

/** Sujet du résumé d'un candidat (017) : mêmes valeurs que sa ligne dans la fiche. */
export type SummaryRow = {
  readonly subjectId: string;
  readonly label: string;
  readonly percent: number | null;
  /** Questions répondues dont la position du candidat est connue. */
  readonly count: number;
  /** La personne a répondu à une question du sujet : la fiche a un groupe à ouvrir. */
  readonly hasQuestions: boolean;
};

export type SummaryView = {
  readonly priorities: readonly SummaryRow[];
  readonly most: readonly SummaryRow[];
  readonly least: readonly SummaryRow[];
  readonly flat: null | { readonly percent: number; readonly count: number };
};

export type RankingRow = {
  readonly candidateId: string;
  readonly name: string;
  readonly rank: number;
  readonly tied: boolean;
  readonly percent: number;
  readonly band: Band;
  readonly withdrawn: boolean;
  /** `null` : aucun sujet n'a de score. */
  readonly summary: SummaryView | null;
};

export type InsufficientRow = {
  readonly candidateId: string;
  readonly name: string;
  readonly reason: UnrankedReason;
  /** Part (0 à 1) des questions de la version du lien où la position du candidat est connue. */
  readonly coverage: number;
  readonly withdrawn: boolean;
  /** `null` : aucun sujet n'a de score, seule la raison s'affiche. */
  readonly summary: SummaryView | null;
};

const MIXED = BANDS.findIndex((b) => b.band === 'mixed');
/** Pourcentages affichés de la bande « mitigé », bornes comprises (017, R10). */
export const MIXED_RANGE = { min: BANDS[MIXED]!.min, max: BANDS[MIXED - 1]!.min - 1 } as const;

export type ResultsHeaderView = {
  /** Libellés des sujets clés, en ordre canonique. */
  readonly priorities: readonly string[];
  readonly mode: Mode;
  readonly answeredCount: number;
  readonly totalCount: number;
};

export type ResultsView = {
  readonly header: ResultsHeaderView;
  readonly ranking: readonly RankingRow[];
  readonly insufficient: readonly InsufficientRow[];
  readonly noneRanked: boolean;
  /** Classement serré (017, R10) : candidats proches du premier, premier compris. */
  readonly tight: null | { readonly count: number };
  /** Tous les classés sont mitigés (017, R10) : leur nombre. */
  readonly mixed: null | { readonly count: number };
  readonly prior: null | { readonly publishedAt: string; readonly withdrawnCount: number };
};

/** Clé de ligne de thème : identifiant de thème, ou `others` (mode court). */
export type ThemeKey = string;

export const OTHERS_KEY = 'others';

export type ThemeRow = {
  readonly key: ThemeKey;
  /** Libellé du thème ; vide pour `others` (traduit par l'interface). */
  readonly label: string;
  readonly priority: boolean;
  readonly percent: number | null;
  /** Questions répondues du thème à position connue. */
  readonly known: number;
  /** Questions répondues (valeur numérique) du thème. */
  readonly answered: number;
};

export type QuestionRow = {
  readonly questionId: string;
  readonly text: string;
  readonly themeLabels: readonly string[];
  readonly answer: ScaleValue;
  readonly position: ScaleValue | null;
  readonly agreement: AgreementLevel | null;
  readonly evidence: EvidenceLevel | null;
};

/** Questions répondues d'un sujet ; chacune est écrite une seule fois, sous son sujet principal. */
export type QuestionGroup = {
  readonly key: string;
  readonly label: string;
  readonly priority: boolean;
  readonly questions: readonly QuestionRow[];
  /** Questions écrites sous un autre sujet, mais qui comptent aussi dans celui-ci (017, R5). */
  readonly alsoCounts: readonly Pick<QuestionRow, 'questionId' | 'text'>[];
};

export type SkippedRow = {
  readonly questionId: string;
  readonly text: string;
  readonly themeLabels: readonly string[];
  readonly position: ScaleValue | null;
  readonly evidence: EvidenceLevel | null;
};

export type CandidateSheet = {
  readonly candidateId: string;
  readonly name: string;
  readonly party: string;
  readonly status: 'ranked' | 'insufficient-data';
  readonly rank: number | null;
  readonly tied: boolean;
  readonly band: Band | null;
  readonly percent: number | null;
  /** Pourquoi il n'est pas classé ; `null` s'il l'est. */
  readonly reason: UnrankedReason | null;
  readonly withdrawn: boolean;
  readonly themes: readonly ThemeRow[];
  /** Mode court : détail des sujets réunis dans la ligne `others` de `themes`, qui sert aussi au radar. */
  readonly others: readonly ThemeRow[];
  /** Questions répondues par sujet, sujets clés d'abord, puis ordre canonique, dans les deux modes. */
  readonly groups: readonly QuestionGroup[];
  readonly skipped: readonly SkippedRow[];
  readonly unansweredCount: number;
};

/** Emplacement de série, dans l'ordre d'ajout. */
export type SeriesSlot = 1 | 2 | 3 | 4;

export type ComparisonColumn = { readonly candidateId: string; readonly name: string; readonly slot: SeriesSlot; readonly global: number | null };

export type ComparisonRow = { readonly key: ThemeKey; readonly label: string; readonly priority: boolean; readonly values: readonly (number | null)[] };

export type ComparisonView = { readonly columns: readonly ComparisonColumn[]; readonly rows: readonly ComparisonRow[] };

export type ComparisonDetailView = readonly {
  readonly key: ThemeKey;
  readonly label: string;
  readonly questions: readonly {
    readonly questionId: string;
    readonly text: string;
    readonly answer: ScaleValue;
    readonly cells: readonly (Pick<ComparisonColumn, 'candidateId' | 'name' | 'slot'> & Pick<QuestionRow, 'position' | 'agreement' | 'evidence'>)[];
  }[];
}[];

/** Ce qui sépare deux candidats classés (017, R8) : aucune mention d'accord ni de gagnant. */
export type DifferencesView = {
  /** Candidats classés, dans l'ordre du classement. */
  readonly options: readonly { readonly id: string; readonly name: string }[];
  readonly pair: readonly [string, string];
  /** `same` : positions toutes identiques ; `nothing-shared` : jamais les deux positions connues. */
  readonly state: 'gaps' | 'same' | 'nothing-shared';
  readonly questions: readonly (Pick<QuestionRow, 'questionId' | 'text' | 'answer'> & {
    readonly cells: readonly (Pick<ComparisonColumn, 'candidateId' | 'name' | 'slot'> & Pick<QuestionRow, 'position' | 'evidence'>)[];
  })[];
};

/** Vue affichée, portée par `history.state.radarResults` (R1). */
export type ViewState =
  | { readonly view: 'ranking' }
  | { readonly view: 'candidate'; readonly candidateId: string; /** Sujet visé à l'ouverture (017, R6). */ readonly subjectId?: string }
  | { readonly view: 'compare'; readonly candidateIds: readonly string[] };

export const MAX_COMPARED = 4;

/** Radar (011) : valeurs `ThemeScore.percent` telles quelles, une par axe. */
export type RadarView = {
  readonly axes: readonly { readonly key: ThemeKey; readonly label: string; readonly priority: boolean }[];
  readonly series: readonly { readonly slot: SeriesSlot; readonly name: string; readonly values: readonly (number | null)[] }[];
};

/** Sous ce nombre d'axes calculables, les barres remplacent le radar (FR-020). */
export const MIN_RADAR_AXES = 3;
/** Candidats classés montrés par le radar de la page de classement (FR-017a). */
export const RANKING_RADAR_COUNT = 3;
export const MIN_COMPARED = 2;

// ── Place parmi les candidats (015, data-model.md § 5 et § 6).

/** Candidats affichés à la fois, un par emplacement de couleur. */
export const MAX_PLACE_SHOWN = 4;
/** Candidats affichés au départ : les mêmes premiers que le radar du classement. */
export const DEFAULT_PLACE_SHOWN = RANKING_RADAR_COUNT;
/** Sujets croisés à la fois, un par dimension. */
export const MAX_PLACE_SUBJECTS = 3;

export type PlaceSelection = {
  /** Vue d'ensemble, utilisée quand `subjects` est vide. */
  readonly overview: 'column' | 'top';
  /** 1 à 4 candidats classés, dans l'ordre d'ajout ; `slot`, unique, fait foi pour la couleur. */
  readonly shown: readonly { readonly candidateId: string; readonly slot: SeriesSlot }[];
  /** 0 à 3 sujets, dans l'ordre d'ajout. */
  readonly subjects: readonly ThemeKey[];
};

export type PlaceAction =
  | { readonly type: 'toggleCandidate'; readonly candidateId: string }
  | { readonly type: 'toggleSubject'; readonly subject: ThemeKey }
  | { readonly type: 'showOverview'; readonly overview: PlaceSelection['overview'] };

export type PlaceRefusal = 'limit' | 'last' | 'subjects-full' | 'blocked';

export type PlaceAxis = { readonly key: ThemeKey; readonly label: string; readonly priority: boolean };

/** Position affichable ; `null` : inconnue. `at`, approché, ne sert qu'au dessin. */
export type PlacePosition = { readonly value: Ratio; readonly at: number; readonly side: SideOf } | null;

/** Sujet proposé au croisement ; `blocked` : trop peu de réponses pour situer le répondant. */
export type PlaceSubject = PlaceAxis & {
  readonly terms: { readonly negative: string; readonly positive: string };
  readonly respondent: PlacePosition;
  readonly blocked: 'respondent-unknown' | null;
};

export type PlaceCandidate = {
  readonly candidateId: string;
  readonly name: string;
  readonly withdrawn: boolean;
  /** `null` : non classé, comme `percent`. */
  readonly rank: number | null;
  readonly percent: number | null;
  /** Alignés sur `axes`. */
  readonly agreements: readonly (number | null)[];
  /** Alignées sur `subjects`. */
  readonly positions: readonly PlacePosition[];
  /** Alignées sur `subjects` : pourquoi l'accord est bien plus faible que la proximité (FR-019). */
  readonly gapCauses: readonly (GapCause | null)[];
};

export type PlaceView = {
  readonly axes: readonly PlaceAxis[];
  /** Même ordre que `axes`. */
  readonly subjects: readonly PlaceSubject[];
  /** Classés par rang, puis non classés. */
  readonly candidates: readonly PlaceCandidate[];
  /** Par axe, les classés à l'accord affiché le plus élevé, ex æquo compris. */
  readonly bestByAxis: readonly (readonly string[])[];
};

/** Vue croisée d'un à trois sujets (015, data-model.md § 7) ; coordonnées dans [−1, +1], une par sujet. */
export type CrossView = {
  /** Dans l'ordre d'ajout. */
  readonly subjects: readonly ThemeKey[];
  readonly respondent: readonly number[];
  readonly placed: readonly { readonly candidateId: string; readonly at: readonly number[] }[];
  /** Sans point, faute de position sur au moins un sujet. */
  readonly unknown: readonly string[];
  /** Les plus proches du répondant parmi `placed`, ex æquo compris. */
  readonly closest: readonly string[];
};

/** Fiche d'un candidat (015, data-model.md § 8) : rang et score `null` s'il n'est pas classé. */
export type PlaceSheetView = Pick<PlaceCandidate, 'candidateId' | 'name' | 'withdrawn' | 'rank' | 'percent'> & {
  readonly rows: readonly (PlaceAxis & {
    readonly terms: PlaceSubject['terms'];
    readonly respondent: PlacePosition;
    readonly candidate: PlacePosition;
    readonly agreement: number | null;
    readonly gapCause: GapCause | null;
  })[];
};

// ── Exemplarité (011, FR-014) : faits et exigences, sans total, note ni rang.

export type ExSourceView = { readonly title: string; readonly url: string; readonly date: string };

/** Fait publié ; dates déjà écrites (JJ/MM/AAAA), listes fermées traduites par l'interface. */
export type ExElementView = {
  readonly id: string;
  readonly category: ExCategory;
  readonly stage: ExStage | null;
  readonly domain: ExDomain;
  readonly strength: Strength;
  readonly qualification: string;
  readonly court: string;
  readonly date: string;
  readonly sentence: string | null;
  readonly announcement: null | { readonly by: 'parquet' | 'juridiction'; readonly date: string };
  readonly support: null | {
    readonly quote: string;
    readonly date: string;
    readonly source: ExSourceView;
    readonly supported: { readonly name: string; readonly qualification: string; readonly court: string; readonly date: string };
  };
  readonly sources: readonly (ExSourceView & { readonly nature: ExSourceNature })[];
  readonly verifiedAt: string;
};

export type CandidateExemplarityView = {
  readonly candidateId: string;
  readonly name: string;
  readonly checkedAt: string;
  readonly elements: readonly ExElementView[];
  /** Pour chaque exigence, dans le même ordre, les identifiants des éléments qui en relèvent. */
  readonly matches: readonly (readonly string[])[];
};

export type ExemplarityView = {
  /** Ordre alphabétique, jamais celui du classement. */
  readonly candidates: readonly CandidateExemplarityView[];
  readonly requirements: readonly { readonly principle: string; readonly intensity: 1 | 2 }[];
  readonly blockUnanswered: boolean;
  /** Lien d'une version antérieure : les faits montrés sont ceux de la version courante. */
  readonly currentFacts: boolean;
};
