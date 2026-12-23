// Vue « version de banque » dérivée d'un jeu publié (data-model.md § 3, research.md R1, R7).
// FR-018, FR-020, FR-036, FR-037, FR-039, FR-041 : une version est immuable et se suffit à
// elle-même ; sélection, score et codec ne lisent jamais la forme des fichiers.
import type { ExCriterion, MainDataset, Polarity, PositionCell, PublishedExElement, PublishedExSource } from '../dataset';
import { EX_CATEGORIES, EX_DOMAINS, MAX_THEMES } from '../dataset';
import { MAX_PRIORITIES, MIN_PRIORITIES, StateError } from '../types';

export type BankTheme = {
  readonly id: string;
  readonly label: string;
  readonly index: number;
  /** Les deux pôles publiés du sujet (015) ; ni la sélection, ni le score, ni le codec ne les lisent. */
  readonly axis: { readonly negative: string; readonly positive: string };
};

export type BankQuestion = {
  readonly id: string;
  readonly text: string;
  /** Indices canoniques de ses 1 ou 2 thèmes (le premier est le thème principal éditorial). */
  readonly themeIndices: readonly number[];
  /** `+` : l'accord va vers le pôle `positive` du thème principal ; `-` : vers le pôle `negative` (015). */
  readonly polarity: Polarity;
  /** Pouvoir discriminant `D_q` figé par la 002, dans [0, 2] (FR-020). */
  readonly discriminant: number;
  /** Enjeu (007) ; `null` pour les règles 1, qui l'ignorent. */
  readonly subject: string | null;
  /** Nombre de candidats de la version dont la position est connue (toujours dérivé de `positions`, neutre 0 compris). */
  readonly coverage: number;
  /** Rang dans `BankVersion.questions` (et donc dans chaque ligne de `positions`). */
  readonly index: number;
};

export type BankCandidate = { readonly id: string; readonly name: string; readonly party: string };

/** Question d'Exemplarité (011) : hors thèmes, hors positions, jamais lue par le score (FR-014). */
export type BankExemplarityQuestion = {
  readonly id: string;
  readonly text: string;
  readonly principle: string;
  readonly polarity: Polarity;
  /** Rang dans le bloc. */
  readonly index: number;
  readonly criterion: ExCriterion;
};

export type BankExemplarity = {
  readonly questions: readonly BankExemplarityQuestion[];
  /** Éléments publiés par candidat. */
  readonly elements: ReadonlyMap<string, readonly PublishedExElement[]>;
  /** Date de vérification par candidat. */
  readonly checkedAt: ReadonlyMap<string, string>;
  readonly sources: ReadonlyMap<string, PublishedExSource>;
};

/** Bloc vide des versions antérieures aux règles 5. */
export const NO_EXEMPLARITY: BankExemplarity = { questions: [], elements: new Map(), checkedAt: new Map(), sources: new Map() };

export type BankVersion = {
  readonly version: number;
  readonly publishedAt: string;
  /** Règles de sélection : 1 = 003 (v1, v2), 2 = par enjeu et par ancrage (007), 3 = par couverture (009), 4 = 3 avec mode court commun (013), 5 = 4 + bloc d'Exemplarité (011). */
  readonly selectionRules: 1 | 2 | 3 | 4 | 5;
  /** `k` de la banque resserrée (009 R4) ; `null` avant les règles 3. */
  readonly minQuestionCoverage: number | null;
  readonly themes: readonly BankTheme[];
  readonly themeIndexById: ReadonlyMap<string, number>;
  readonly questions: readonly BankQuestion[];
  readonly questionById: ReadonlyMap<string, BankQuestion>;
  readonly candidates: readonly BankCandidate[];
  /** Positions alignées sur `questions` ; `null` = inconnue. */
  readonly positions: ReadonlyMap<string, readonly PositionCell[]>;
  /** Bloc d'Exemplarité ; vide si `selectionRules` < 5. */
  readonly exemplarity: BankExemplarity;
};

export type BankErrorCode =
  | 'too-many-themes'
  | 'duplicate-theme'
  | 'bad-theme-ref'
  | 'misaligned-positions'
  | 'too-many-themes-for-quotas'
  | 'unknown-selection-rules'
  | 'missing-subject'
  | 'coverage-mismatch'
  | 'exemplarity-mismatch'
  | 'exemplarity-unknown-candidate'
  | 'exemplarity-bad-criterion';

/** Version de banque incompatible avec les invariants du domaine (erreur de configuration). */
export class BankError extends Error {
  readonly code: BankErrorCode;

  constructor(code: BankErrorCode, detail?: string) {
    super(detail ? `${code} : ${detail}` : code);
    this.name = 'BankError';
    this.code = code;
  }
}

/** Bloc d'Exemplarité d'un jeu publié : présent si et seulement si règles 5, un jeu d'éléments daté par candidat. */
function exemplarityOf(ds: MainDataset, selectionRules: number): BankExemplarity {
  const ex = ds.exemplarity;
  if ((selectionRules === 5) !== (ex !== undefined)) throw new BankError('exemplarity-mismatch', ex ? `bloc présent en règles ${selectionRules}` : 'bloc absent en règles 5');
  if (!ex) return NO_EXEMPLARITY;
  const known = new Set(ds.candidates.map((c) => c.id));
  for (const id of [...Object.keys(ex.elements), ...Object.keys(ex.checkedAt)]) if (!known.has(id)) throw new BankError('exemplarity-unknown-candidate', id);
  for (const id of known) if (!Object.hasOwn(ex.elements, id) || !Object.hasOwn(ex.checkedAt, id)) throw new BankError('exemplarity-mismatch', `candidat sans éléments ou sans date de vérification : ${id}`);
  const questions = ex.questions.map((q, index): BankExemplarityQuestion => {
    const { categories, domains } = q.criterion;
    const valid = categories.length > 0 && categories.every((c) => EX_CATEGORIES.includes(c)) && (domains === 'all' || (domains.length > 0 && domains.every((d) => EX_DOMAINS.includes(d))));
    if (!valid) throw new BankError('exemplarity-bad-criterion', q.id);
    return { id: q.id, text: q.text, principle: q.principle, polarity: q.polarity, index, criterion: { categories, domains } };
  });
  return { questions, elements: new Map(Object.entries(ex.elements)), checkedAt: new Map(Object.entries(ex.checkedAt)), sources: new Map(Object.entries(ex.sources)) };
}

/** Construit la vue d'une version ; lève `BankError` si un invariant de la 002 est violé. */
export function bankFromDataset(ds: MainDataset): BankVersion {
  const selectionRules = (ds.selectionRules ?? 1) as number;
  if (selectionRules !== 1 && selectionRules !== 2 && selectionRules !== 3 && selectionRules !== 4 && selectionRules !== 5) throw new BankError('unknown-selection-rules', String(selectionRules));
  if (ds.themes.length > MAX_THEMES) throw new BankError('too-many-themes', `${ds.themes.length} > ${MAX_THEMES}`);
  const themeIndexById = new Map<string, number>();
  const themes = ds.themes.map((t, index): BankTheme => {
    if (themeIndexById.has(t.id)) throw new BankError('duplicate-theme', t.id);
    themeIndexById.set(t.id, index);
    return { id: t.id, label: t.label, index, axis: { negative: t.axis.negative, positive: t.axis.positive } };
  });

  // Couverture dérivée de `positions` (009 R3) : cases non `null` des candidats de la version.
  const coverageOf = (index: number): number => {
    let known = 0;
    for (const c of ds.candidates) if (ds.positions[c.id]?.[index] != null) known++;
    return known;
  };

  const questionById = new Map<string, BankQuestion>();
  const questions = ds.questions.map((q, index): BankQuestion => {
    if (q.themes.length < 1 || q.themes.length > 2) throw new BankError('bad-theme-ref', `${q.id} : ${q.themes.length} thèmes`);
    const themeIndices = q.themes.map((id) => {
      const i = themeIndexById.get(id);
      if (i === undefined) throw new BankError('bad-theme-ref', `${q.id} : thème inconnu ${id}`);
      return i;
    });
    if (new Set(themeIndices).size !== themeIndices.length) throw new BankError('bad-theme-ref', `${q.id} : thème en double`);
    if (selectionRules !== 1 && q.subject === undefined) throw new BankError('missing-subject', q.id);
    const coverage = coverageOf(index);
    if (selectionRules >= 3 && q.coverage !== coverage) throw new BankError('coverage-mismatch', `${q.id} : ${String(q.coverage)} publiée, ${coverage} calculée`);
    const question: BankQuestion = {
      id: q.id,
      text: q.text,
      themeIndices,
      polarity: q.polarity,
      discriminant: q.discriminant,
      subject: selectionRules !== 1 ? (q.subject ?? null) : null,
      coverage,
      index,
    };
    questionById.set(q.id, question);
    return question;
  });

  const positions = new Map<string, readonly PositionCell[]>();
  const candidates = ds.candidates.map((c): BankCandidate => {
    const row = ds.positions[c.id];
    if (!row || row.length !== questions.length) throw new BankError('misaligned-positions', c.id);
    positions.set(c.id, row);
    return { id: c.id, name: c.name, party: c.party };
  });

  const minQuestionCoverage = selectionRules >= 3 ? (ds.minQuestionCoverage ?? null) : null;
  return {
    version: ds.version,
    publishedAt: ds.publishedAt,
    selectionRules: selectionRules as BankVersion['selectionRules'],
    minQuestionCoverage,
    themes,
    themeIndexById,
    questions,
    questionById,
    candidates,
    positions,
    exemplarity: exemplarityOf(ds, selectionRules),
  };
}

/** Indices canoniques croissants de sujets prioritaires valides (3 à 5, distincts, connus). */
export function priorityIndicesOf(bank: BankVersion, ids: readonly string[]): readonly number[] {
  if (ids.length < MIN_PRIORITIES || ids.length > MAX_PRIORITIES) throw new StateError('bad-priorities', `${ids.length} sujets`);
  const indices = ids.map((id) => {
    const i = bank.themeIndexById.get(id);
    if (i === undefined) throw new StateError('bad-priorities', `thème inconnu ${id}`);
    return i;
  });
  if (new Set(indices).size !== indices.length) throw new StateError('bad-priorities', 'sujet en double');
  return [...indices].sort((a, b) => a - b);
}

/** Sujets prioritaires en ordre canonique ; lève `StateError('bad-priorities')` si invalides. */
export function normalizePriorities(bank: BankVersion, ids: readonly string[]): readonly string[] {
  return priorityIndicesOf(bank, ids).map((i) => bank.themes[i]!.id);
}
