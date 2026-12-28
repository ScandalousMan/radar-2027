// Chargement du corpus YAML (data/corpus) en objet typé, et écriture YAML stable.
// Chaque élément de liste est validé séparément : une erreur n'empêche pas de charger le reste,
// et chaque erreur Zod devient une violation `SCHEMA` désignant `<fichier>:<chemin>`.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { isMap, isScalar, isSeq, parse, parseDocument, stringify, type Document, type YAMLMap } from 'yaml';
import type { z } from 'zod';
import { EXEMPLARITY_THEME_ID } from '@/core/dataset';
import {
  AssemblyGroupSchema,
  CandidateSchema,
  ContributorSchema,
  CoreBankEntrySchema,
  ExElementSchema,
  ExemplarityQuestionSchema,
  ExemplarityThemeSchema,
  ExplanationEntrySchema,
  ExplanationGridSchema,
  GlossaryEntrySchema,
  GovernanceFileSchema,
  JournalEntrySchema,
  PerimeterReviewSchema,
  PositionSchema,
  QuestionSchema,
  SourceSchema,
  ThemeSchema,
  type Corpus,
  type ExplanationFile,
  type ExemplarityQuestion,
  type ExemplarityTheme,
  type Position,
  type Question,
  type Theme,
} from './schema';
import { violation, type Violation } from './rules/types';

function issuePath(path: ReadonlyArray<PropertyKey>): string {
  return path.map((p) => (typeof p === 'number' ? `[${p}]` : `.${String(p)}`)).join('');
}

/** Lit un fichier YAML brut ; `undefined` si absent, violation si illisible. */
export function readYamlRaw(file: string): unknown {
  return parse(readFileSync(file, 'utf8'));
}

export function readYaml(file: string, label: string, violations: Violation[]): unknown {
  try {
    return readYamlRaw(file) ?? null;
  } catch (error) {
    violations.push(violation('SCHEMA', 'file', label, `YAML illisible : ${error instanceof Error ? error.message.split('\n')[0] : String(error)}`));
    return undefined;
  }
}

export function pushIssues(error: z.ZodError, label: string, prefix: string, violations: Violation[]): void {
  for (const issue of error.issues) {
    violations.push(violation('SCHEMA', 'file', `${label}:${prefix}${issuePath(issue.path)}`, issue.message));
  }
}

export function loadList<T>(file: string, label: string, schema: z.ZodType<T> | ((raw: unknown) => z.ZodType<T>), violations: Violation[], onInvalid?: (raw: unknown, error: z.ZodError) => T | null): T[] {
  const raw = readYaml(file, label, violations);
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    violations.push(violation('SCHEMA', 'file', label, 'liste YAML attendue'));
    return [];
  }
  const items: T[] = [];
  raw.forEach((item, i) => {
    const parsed = (typeof schema === 'function' ? schema(item) : schema).safeParse(item);
    if (parsed.success) {
      items.push(parsed.data);
      return;
    }
    pushIssues(parsed.error, label, `[${i}]`, violations);
    const kept = onInvalid?.(item, parsed.error);
    if (kept) items.push(kept);
  });
  return items;
}

/**
 * Une position dont seule la valeur est hors échelle est conservée avec sa valeur brute,
 * pour que la règle `SCALE` la désigne (défense en profondeur, T054).
 */
function keepOutOfScalePosition(raw: unknown, error: z.ZodError): Position | null {
  if (!raw || typeof raw !== 'object') return null;
  const onlyValue = error.issues.every((i) => i.path[0] === 'value');
  const value = (raw as { value?: unknown }).value;
  if (!onlyValue || typeof value !== 'number') return null;
  const parsed = PositionSchema.safeParse({ ...raw, value: 0 });
  if (!parsed.success) return null;
  return { ...parsed.data, value: value as Position['value'] };
}

function yamlFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.yaml'))
    .sort();
}

export const ASSEMBLY_GROUPS_FILE = 'groupes-parlementaires.yaml';

/** Dossier et grille des explications (spec 018). */
export const EXPLANATIONS_DIR = 'explications';
export const EXPLANATION_GRID_FILE = 'explications-grille.yaml';

/** Une explication par fichier ; un fichier invalide donne des violations SCHEMA et n'est pas chargé. */
function loadExplanations(corpusDir: string, violations: Violation[]): ExplanationFile[] {
  const dir = join(corpusDir, EXPLANATIONS_DIR);
  return yamlFiles(dir).flatMap((f) => {
    const label = `${EXPLANATIONS_DIR}/${f}`;
    const raw = readYaml(join(dir, f), label, violations);
    if (raw === undefined) return [];
    const parsed = ExplanationEntrySchema.safeParse(raw);
    if (parsed.success) return [{ file: f.replace(/\.yaml$/, ''), entry: parsed.data }];
    pushIssues(parsed.error, label, '', violations);
    return [];
  });
}

export type LoadedCorpus = { corpus: Corpus; violations: Violation[] };

export function loadCorpus(corpusDir: string): LoadedCorpus {
  const violations: Violation[] = [];
  const label = (file: string) => relative(corpusDir, file) || basename(file);

  const required = (name: string) => {
    const file = join(corpusDir, name);
    if (!existsSync(file)) violations.push(violation('SCHEMA', 'file', name, 'fichier absent'));
    return file;
  };

  const themesFile = required('themes.yaml');
  const contributorsFile = required('contributors.yaml');
  const candidatesFile = required('candidates.yaml');
  const governanceFile = required('governance.yaml');

  // 011 R6 : le thème Exemplarité quitte la liste des thèmes politiques dès le chargement.
  const isExemplarity = (raw: unknown) => (raw as { kind?: unknown } | null)?.kind === 'exemplarite';
  const allThemes = existsSync(themesFile) ? loadList<Theme | ExemplarityTheme>(themesFile, 'themes.yaml', (raw) => (isExemplarity(raw) ? ExemplarityThemeSchema : ThemeSchema), violations) : [];
  const themes = allThemes.filter((t): t is Theme => t.kind !== 'exemplarite');
  const contributors = existsSync(contributorsFile) ? loadList(contributorsFile, 'contributors.yaml', ContributorSchema, violations) : [];
  const candidates = existsSync(candidatesFile) ? loadList(candidatesFile, 'candidates.yaml', CandidateSchema, violations) : [];

  let governance: Corpus['governance'] = null;
  if (existsSync(governanceFile)) {
    const raw = readYaml(governanceFile, 'governance.yaml', violations);
    if (raw !== undefined) {
      const parsed = GovernanceFileSchema.safeParse(raw);
      if (parsed.success) governance = parsed.data;
      else pushIssues(parsed.error, 'governance.yaml', '', violations);
    }
  }

  const group = <T>(sub: string, schema: z.ZodType<T>, onInvalid?: (raw: unknown, e: z.ZodError) => T | null, options: { except?: string; into?: Violation[] } = {}) => {
    const map = new Map<string, T[]>();
    const dir = join(corpusDir, sub);
    for (const f of yamlFiles(dir)) {
      if (f === options.except) continue;
      const file = join(dir, f);
      map.set(f.replace(/\.yaml$/, ''), loadList(file, label(file), schema, options.into ?? violations, onInvalid));
    }
    return map;
  };

  // Fichiers d'Exemplarité (011) : une faute de forme d'un élément porte le code EXEM-SCHEMA.
  const exemplarityQuestions = `${EXEMPLARITY_THEME_ID}.yaml`;
  const exemplarityQuestionsFile = join(corpusDir, 'questions', exemplarityQuestions);
  const elementFaults: Violation[] = [];
  const elements = group('exemplarite', ExElementSchema, undefined, { into: elementFaults });
  violations.push(...elementFaults.map((v) => ({ ...v, rule: 'EXEM-SCHEMA' })));
  const reviewsFile = join(corpusDir, 'revues-perimetre.yaml');

  const corpus: Corpus = {
    themes,
    contributors,
    candidates,
    governance,
    questions: group('questions', QuestionSchema, undefined, { except: exemplarityQuestions }),
    sources: group('sources', SourceSchema),
    positions: group('positions', PositionSchema, keepOutOfScalePosition),
    exemplarity: {
      themes: allThemes.filter((t): t is ExemplarityTheme => t.kind === 'exemplarite'),
      questions: existsSync(exemplarityQuestionsFile) ? loadList(exemplarityQuestionsFile, label(exemplarityQuestionsFile), ExemplarityQuestionSchema, violations) : [],
      elements,
    },
    perimeterReviews: existsSync(reviewsFile) ? loadList(reviewsFile, 'revues-perimetre.yaml', PerimeterReviewSchema, violations) : [],
    explanations: loadExplanations(corpusDir, violations),
  };
  // Grille des explications (spec 018) : publiée sur la page Méthodologie.
  const gridFile = join(corpusDir, EXPLANATION_GRID_FILE);
  if (existsSync(gridFile)) corpus.explanationGrid = loadList(gridFile, EXPLANATION_GRID_FILE, ExplanationGridSchema.element, violations);
  // Glossaire (spec 009) : facultatif ; chaque terme est validé séparément (violations SCHEMA).
  const glossaryFile = join(corpusDir, 'glossaire.yaml');
  if (existsSync(glossaryFile)) corpus.glossary = loadList(glossaryFile, 'glossaire.yaml', GlossaryEntrySchema, violations);
  // Banque cœur (spec 010) : facultative.
  const coreBankFile = join(corpusDir, 'banque-coeur.yaml');
  if (existsSync(coreBankFile)) corpus.coreBank = loadList(coreBankFile, 'banque-coeur.yaml', CoreBankEntrySchema, violations);
  // Journal des changements (spec 012) : facultatif.
  const journalFile = join(corpusDir, 'journal.yaml');
  if (existsSync(journalFile)) corpus.journal = loadList(journalFile, 'journal.yaml', JournalEntrySchema, violations);
  // Groupes de l'Assemblée (spec 014) : facultatif.
  const groupsFile = join(corpusDir, ASSEMBLY_GROUPS_FILE);
  if (existsSync(groupsFile)) corpus.assemblyGroups = loadList(groupsFile, ASSEMBLY_GROUPS_FILE, AssemblyGroupSchema, violations);
  return { corpus, violations };
}

/** Écrit un YAML stable pour des diffs lisibles : ordre des clés conservé, 2 espaces, pas de repli. */
export function writeYaml(file: string, value: unknown): void {
  writeFileSync(file, stringify(value, { indent: 2, lineWidth: 0, aliasDuplicateObjects: false }), 'utf8');
}

/** Réécrit un document YAML en gardant la fin de fichier d'origine (ligne vide finale, absence de saut de ligne). */
function writeYamlDocument(file: string, doc: Document, original: string): void {
  const tail = /\s*$/.exec(original)?.[0] ?? '';
  writeFileSync(file, doc.toString({ lineWidth: 0 }).replace(/\s*$/, '') + tail, 'utf8');
}

function parseYamlList(file: string): { text: string; doc: Document } {
  const text = readFileSync(file, 'utf8');
  const doc: Document = parseDocument(text);
  if (doc.errors.length > 0) throw doc.errors[0];
  if (doc.contents !== null && !isSeq(doc.contents)) throw new Error(`${file} : liste YAML attendue.`);
  return { text, doc };
}

/**
 * Modifie sur place les éléments (mappings) d'un fichier YAML liste en conservant commentaires,
 * guillemets, lignes vides et fin de fichier : seules les clés touchées par `edit` changent dans le texte.
 * `edit` renvoie `true` s'il a modifié l'élément ; le fichier n'est réécrit que dans ce cas.
 */
export function editYamlListItems(file: string, edit: (item: YAMLMap<unknown, unknown>) => boolean): boolean {
  const { text, doc } = parseYamlList(file);
  let changed = false;
  if (isSeq(doc.contents)) for (const item of doc.contents.items) if (isMap(item) && edit(item)) changed = true;
  if (changed) writeYamlDocument(file, doc, text);
  return changed;
}

/**
 * Ajoute un élément en fin de fichier YAML liste sans toucher au reste du texte
 * (commentaires et mise en forme conservés) ; crée le fichier s'il est absent ou vide.
 */
export function appendYamlListItem(file: string, value: Record<string, unknown>): void {
  if (!existsSync(file)) {
    writeYaml(file, [value]);
    return;
  }
  const { text, doc } = parseYamlList(file);
  if (!isSeq(doc.contents)) {
    writeYaml(file, [value]);
    return;
  }
  doc.contents.items.push(doc.createNode(value, { aliasDuplicateObjects: false }));
  writeYamlDocument(file, doc, text.trim() === '' ? '\n' : text);
}

/**
 * Affecte des clés scalaires d'un élément YAML : valeur remplacée en place si la clé existe
 * (commentaire de ligne conservé), clé ajoutée en fin d'élément sinon (comme `Object.assign`).
 */
export function setYamlKeys(item: YAMLMap<unknown, unknown>, values: Record<string, string | number | boolean>): void {
  for (const [key, value] of Object.entries(values)) {
    const node = item.get(key, true);
    if (isScalar(node)) node.value = value;
    else item.set(key, value);
  }
}

/** Toutes les questions politiques du corpus, tous fichiers confondus, avec leur fichier. */
export function allQuestions(corpus: Corpus) {
  return [...corpus.questions].flatMap(([file, qs]) => qs.map((q) => ({ file, question: q })));
}

/** Questions politiques et d'Exemplarité : pour les règles communes de rédaction, de relecture et d'identité. */
export function everyQuestion(corpus: Corpus): { file: string; question: Question | ExemplarityQuestion }[] {
  return [...allQuestions(corpus), ...corpus.exemplarity.questions.map((question) => ({ file: EXEMPLARITY_THEME_ID, question }))];
}

export function allSources(corpus: Corpus) {
  return [...corpus.sources].flatMap(([file, ss]) => ss.map((s) => ({ file, source: s })));
}

export function allPositions(corpus: Corpus) {
  return [...corpus.positions].flatMap(([candidate, ps]) => ps.map((p) => ({ candidate, position: p })));
}

/** Identifiant de position désigné par les règles : `<candidat>/<question>`. */
export function positionId(candidate: string, question: string): string {
  return `${candidate}/${question}`;
}
