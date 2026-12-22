// Types du jeu de données publié (contracts/published-dataset.md, data-model.md § 10–12).
// Module pur : consommé par les scripts de données, la page Méthodologie et la fonctionnalité 003.

/** Niveau de preuve codé sur un caractère dans `main.json` : programme, livre/plateforme, déclaration/vote. */
export type EvidenceCode = 'p' | 'l' | 'd';

/** Niveaux de preuve, du plus fort au plus faible ; identique au type de `src/ui/EvidenceBadge`. */
export type EvidenceLevel = 'programme' | 'livre_plateforme' | 'declaration_vote';

/** Ordre de force des niveaux (le premier est le plus fort). */
export const EVIDENCE_LEVELS: readonly EvidenceLevel[] = ['programme', 'livre_plateforme', 'declaration_vote'];

export const evidenceLevelFromCode: Readonly<Record<EvidenceCode, EvidenceLevel>> = {
  p: 'programme',
  l: 'livre_plateforme',
  d: 'declaration_vote',
};

export const evidenceCodeFromLevel: Readonly<Record<EvidenceLevel, EvidenceCode>> = {
  programme: 'p',
  livre_plateforme: 'l',
  declaration_vote: 'd',
};

/** Échelle d'accord −2 … +2. */
export type ScaleValue = -2 | -1 | 0 | 1 | 2;

export const SCALE_VALUES: readonly ScaleValue[] = [-2, -1, 0, 1, 2];

/** Case du tableau de positions : `null` = inconnue, sinon valeur et niveau de preuve. */
export type PositionCell = null | readonly [value: ScaleValue, level: EvidenceCode];

export type DatePrecision = 'day' | 'month' | 'year';

/** Date à précision variable : `2026`, `2026-03` ou `2026-03-14`. */
export type DateWithPrecision = { date: string; precision: DatePrecision };

export type Polarity = '+' | '-';

/** Gouvernance publiée telle quelle (FR-044), sans les seuils internes de validation. */
export type Governance = {
  inclusionCriteria: { id: string; kind: 'inclusion' | 'withdrawal'; text: string }[];
  neutralityChecklist: { id: string; text: string }[];
  evidenceLevels: { id: EvidenceLevel; label: string; definition: string }[];
  /** Gabarit d'URL de signalement ; `{title}` est remplacé par le titre encodé. */
  reportIssueUrl: string;
};

export type PublishedTheme = {
  id: string;
  label: string;
  description: string;
  axis: { negative: string; positive: string };
  order: number;
};

export type PublishedCandidate = {
  id: string;
  name: string;
  party: string;
  status: 'declared';
  /** Couverture FR-033, arrondie à 3 décimales. */
  coverage: number;
};

export type WithdrawnCandidate = {
  id: string;
  name: string;
  withdrawnAt: string;
  /** Identifiant du critère de retrait de `governance.inclusionCriteria`. */
  criterion: string;
};

export type PublishedQuestion = {
  id: string;
  text: string;
  /** Un ou deux thèmes ; le premier est le thème principal. */
  themes: string[];
  polarity: Polarity;
  /** Pouvoir discriminant FR-034, arrondi à 4 décimales. */
  discriminant: number;
  /** Enjeu (007 FR-001) : deux questions du même enjeu ne figurent jamais dans la même liste. Présent si `selectionRules` vaut 2 ou plus. */
  subject?: string;
  /** Couverture (009 FR-001) : nombre de cases non `null` de la colonne dans `positions`. Présente si et seulement si `selectionRules` vaut 3 ou plus. */
  coverage?: number;
};

// ── Exemplarité (011, contracts/published-dataset.md) : bloc publié à part, jamais dans `themes`,
// `questions` ni `positions`, donc jamais dans le score (FR-014). Listes fermées partagées avec les
// schémas des scripts de données.

/** Catégories d'un élément de parcours (FR-010). */
export const EX_CATEGORIES = ['condamnation_definitive', 'procedure_en_cours', 'soutien_condamne'] as const;
export type ExCategory = (typeof EX_CATEGORIES)[number];

/** Stades de procédure (R7) ; absent pour `soutien_condamne`. */
export const EX_STAGES = [
  'enquete_annoncee',
  'information_judiciaire',
  'mise_en_examen',
  'renvoi',
  'condamnation_premiere_instance',
  'condamnation_appel',
  'condamnation_definitive',
] as const;
export type ExStage = (typeof EX_STAGES)[number];

/** Domaines des faits (R7), utilisés par les critères. */
export const EX_DOMAINS = ['probite', 'financement_politique', 'fiscal', 'atteinte_personnes', 'expression', 'autre'] as const;
export type ExDomain = (typeof EX_DOMAINS)[number];

/** Natures de source d'un fait judiciaire (R8). */
export const EX_SOURCE_NATURES = ['decision', 'communique_officiel', 'presse'] as const;
export type ExSourceNature = (typeof EX_SOURCE_NATURES)[number];

/** Issues qui closent un élément ; un élément clos n'est jamais publié (FR-012). */
export const EX_OUTCOMES = ['relaxe', 'acquittement', 'non_lieu', 'classement', 'prescription', 'infirmation'] as const;
export type ExOutcome = (typeof EX_OUTCOMES)[number];

/** Identifiant réservé du thème Exemplarité dans le corpus ; interdit dans `MainDataset.themes`. */
export const EXEMPLARITY_THEME_ID = 'exemplarite';

/** Nombre minimal de questions du bloc (FR-015). */
export const MIN_EXEMPLARITY_QUESTIONS = 6;

/** Critère fermé d'une question : les éléments d'une des catégories et d'un des domaines. */
export type ExCriterion = { categories: readonly ExCategory[]; domains: readonly ExDomain[] | 'all' };

export type PublishedExQuestion = {
  id: string;
  text: string;
  /** Reformulation neutre de l'exigence, affichée dans la rubrique. */
  principle: string;
  /** `+` : l'accord exprime l'exigence ; `-` : le désaccord l'exprime. */
  polarity: Polarity;
  criterion: ExCriterion;
};

export type PublishedExElement = {
  id: string;
  category: ExCategory;
  stage?: ExStage;
  domain: ExDomain;
  /** Qualification exacte des faits selon la décision ou l'acte. */
  qualification: string;
  court: string;
  date: DateWithPrecision;
  sentence?: string;
  officialAnnouncement?: { by: 'parquet' | 'juridiction'; at: string };
  support?: { quote: string; quoteSource: string; at: string; supported: { name: string; qualification: string; court: string; date: DateWithPrecision; source: string } };
  sources: { source: string; nature: ExSourceNature }[];
  verifiedAt: string;
};

export type PublishedExSource = { url: string; title: string; publishedAt: DateWithPrecision; accessedAt: string; archiveUrl?: string };

export type PublishedExemplarity = {
  label: string;
  description: string;
  /** Ordre canonique = ordre de présentation dans le bloc. */
  questions: PublishedExQuestion[];
  /** Pour chaque candidat de `candidates`, ses éléments publiés (liste vide autorisée). */
  elements: Record<string, PublishedExElement[]>;
  /** Pour chaque candidat, date de la dernière recherche documentée (« aucun fait relevé à la date du … »). */
  checkedAt: Record<string, string>;
  /** Sources citées par les éléments. */
  sources: Record<string, PublishedExSource>;
};

/** `public/data/versions/<n>/main.json`. */
export type MainDataset = {
  version: number;
  publishedAt: string;
  /** Règles de sélection : absent = règles de 003 (v1, v2), `2` = par enjeu et par ancrage (007), `3` = par couverture (009), `4` = 3 avec mode court commun (013), `5` = 4 + bloc d'Exemplarité en fin de sélection (011). */
  selectionRules?: 2 | 3 | 4 | 5;
  /** Minimum de couverture `k` de la banque active (009 R4). Présent si et seulement si `selectionRules` vaut 3 ou plus. */
  minQuestionCoverage?: number;
  themes: PublishedTheme[];
  candidates: PublishedCandidate[];
  withdrawn: WithdrawnCandidate[];
  questions: PublishedQuestion[];
  /** Pour chaque candidat inclus, un tableau aligné sur `questions`. */
  positions: Record<string, PositionCell[]>;
  governance: Governance;
  /** Bloc d'Exemplarité (011). Présent si et seulement si `selectionRules` vaut 5. */
  exemplarity?: PublishedExemplarity;
};

/**
 * Vote nominatif du candidat sur une page de scrutin de l'Assemblée (014 US2), avec la répartition
 * de son groupe d'alors. Contexte seulement : le fichier détail n'entre dans aucun calcul (FR-008).
 */
export type PublishedVote = {
  legislature: number;
  number: number;
  /** Objet exact du scrutin, tel que l'Assemblée le publie (« l'amendement n° 2… »). */
  object: string;
  sense: 'pour' | 'contre' | 'abstention';
  /** Le député a déclaré après coup avoir voulu voter autrement (mise au point). */
  corrected?: true;
  group: { name: string; pour: number; contre: number; abstention: number };
};

export type PublishedSource = {
  url: string;
  title: string;
  kind: EvidenceLevel;
  publishedAt: DateWithPrecision;
  accessedAt: string;
  archiveUrl?: string;
  /** Présent seulement sur une page de scrutin où le candidat du fichier a voté (014). */
  vote?: PublishedVote;
};

export type PublishedPosition = {
  value: ScaleValue;
  level: EvidenceCode;
  quote: string;
  quoteSource: string;
  justification: string;
  old?: true;
  sources: string[];
};

/** `public/data/versions/<n>/candidates/<id>.json`. */
export type CandidateDetail = {
  version: number;
  candidate: { id: string; name: string; party: string };
  sources: Record<string, PublishedSource>;
  positions: Record<string, PublishedPosition>;
};

export type VersionEntry = {
  number: number;
  publishedAt: string;
  questionCount: number;
  candidateCount: number;
  mainHash: string;
  detailHashes: Record<string, string>;
};

/** `public/data/versions.json`. */
export type VersionRegistry = {
  current: number;
  versions: VersionEntry[];
};

/** Nombre maximal de versions (format de lien de la 003, FR-040). */
export const MAX_VERSIONS = 256;

/** Nombre maximal de thèmes publiés. */
export const MAX_THEMES = 24;
