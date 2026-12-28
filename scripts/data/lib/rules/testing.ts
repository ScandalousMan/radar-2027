// Aide aux tests des règles : contexte frais construit sur la fixture minimale.
import { join } from 'node:path';
import { openCache } from '../cache';
import { loadCorpus } from '../corpus';
import { loadResearch } from '../research';
import { DEFAULT_THRESHOLDS, type ExplanationEntry } from '../schema';
import { normalize, sha256 } from '../text';
import type { Rule, RuleContext } from './types';

export const MINIMAL_DIR = join(process.cwd(), 'data', 'fixtures', 'minimal');

/** Corpus de la fixture minimale (nouvel objet à chaque appel, mutable par le test), cache inclus. */
export function minimalContext(options: { cache?: boolean } = {}): RuleContext {
  const { corpus, violations } = loadCorpus(join(MINIMAL_DIR, 'corpus'));
  if (violations.length > 0) throw new Error(`fixture minimale invalide : ${JSON.stringify(violations)}`);
  return {
    corpus,
    cache: options.cache === false ? undefined : openCache(join(MINIMAL_DIR, 'cache')),
    thresholds: corpus.governance?.thresholds ?? DEFAULT_THRESHOLDS,
  };
}

export const EXEMPLARITY_DIR = join(process.cwd(), 'data', 'fixtures', 'exemplarite');

/** Fixture fictive de l'Exemplarité (011) : thème actif, 6 questions, éléments de « Candidat A », revue et journaux. */
export function exemplarityContext(): RuleContext & { research: NonNullable<RuleContext['research']> } {
  const { corpus, violations } = loadCorpus(join(EXEMPLARITY_DIR, 'corpus'));
  const loaded = loadResearch(join(EXEMPLARITY_DIR, 'recherche'));
  const faults = [...violations, ...loaded.violations];
  if (faults.length > 0) throw new Error(`fixture Exemplarité invalide : ${JSON.stringify(faults)}`);
  return { corpus, cache: openCache(join(EXEMPLARITY_DIR, 'cache')), thresholds: corpus.governance?.thresholds ?? DEFAULT_THRESHOLDS, research: loaded.research };
}

/** Élément de la fixture Exemplarité par numéro (mutable par le test). */
export function elementOf(ctx: RuleContext, n: number) {
  const found = ctx.corpus.exemplarity.elements.get('candidat-a')?.find((e) => e.id === `candidat-a-exe-${String(n).padStart(3, '0')}`);
  if (!found) throw new Error(`élément ${n} absent`);
  return found;
}

/** Identifiants des éléments désignés par une règle (violations et avertissements). */
export function ids(rule: Rule, ctx: RuleContext, severity: 'error' | 'warning' = 'error'): string[] {
  return rule
    .run(ctx)
    .filter((v) => v.severity === severity)
    .map((v) => v.entity.id);
}

export function questionsOf(ctx: RuleContext, theme: string) {
  const qs = ctx.corpus.questions.get(theme);
  if (!qs) throw new Error(`thème ${theme} absent`);
  return qs;
}

/** Contexte de la fixture minimale complété de son corpus de preuves (`minimal/recherche/`). */
export function researchContext(options: { cache?: boolean } = {}): RuleContext & { research: NonNullable<RuleContext['research']> } {
  const ctx = minimalContext(options);
  const { research, violations } = loadResearch(join(MINIMAL_DIR, 'recherche'));
  if (violations.length > 0) throw new Error(`recherche de la fixture minimale invalide : ${JSON.stringify(violations)}`);
  return { ...ctx, research };
}

/** Preuve de la fixture minimale (mutable par le test). */
export function evidenceOf(ctx: RuleContext, id: string) {
  for (const list of ctx.research?.evidence.values() ?? []) {
    const found = list.find((e) => e.id === id);
    if (found) return found;
  }
  throw new Error(`preuve ${id} absente`);
}

/** Personnalité de la fixture minimale (mutable par le test). */
export function personalityOf(ctx: RuleContext, id: string) {
  const found = ctx.research?.personalities.find((p) => p.id === id);
  if (!found) throw new Error(`personnalité ${id} absente`);
  return found;
}

/** Journal unique de la fixture minimale (mutable par le test). */
export const FIXTURE_JOURNAL = '2026-11-22-fixture-minimale';
export function journalOf(ctx: RuleContext, id: string = FIXTURE_JOURNAL) {
  const found = ctx.research?.journals.get(id);
  if (!found) throw new Error(`journal ${id} absent`);
  return found;
}

const REVIEWERS = ['claude', 'relecture-partisan', 'relecture-opposant', 'relecture-exterieure'];

/** Documents fictifs de l'explication de test, par identifiant de source. */
export const EXPLANATION_DOCUMENTS = {
  bilan: 'Bilan fictif. La production atteint 547,5 TWh en 2025, dont 373 TWh nucléaires, soit 68 %. Les autres sources font 27 %. On compte 30 400 sites.',
  avis: "Avis fictif du conseil. Certains veulent garder la règle, d'autres veulent la changer.",
  partisans: 'Tribune fictive. Nous voulons changer la règle pour les suivants.',
  opposants: 'Tribune fictive. Nous voulons garder la règle pour tous.',
} as const;

/** Explication relue et conforme de `economie-q01` (nouvel objet à chaque appel). */
export function validExplanation(overrides: Partial<ExplanationEntry> = {}): ExplanationEntry {
  const source = (id: keyof typeof EXPLANATION_DOCUMENTS, url: string, kind: 'officielle' | 'defenseurs') => ({
    id,
    title: `Document ${id}`,
    publisher: 'Organisme fictif',
    url,
    publishedAt: '2026-02',
    accessedAt: '2026-12-28',
    kind,
    hash: sha256(normalize(EXPLANATION_DOCUMENTS[id])),
  });
  return {
    question: 'economie-q01',
    statement: 'Énoncé de test numéro 1 du thème Économie.',
    pilot: true,
    status: 'reviewed',
    author: 'claude',
    checkedAt: '2026-12-28',
    sources: [
      source('bilan', 'https://www.vie-publique.fr/fictif/bilan', 'officielle'),
      source('avis', 'https://www.vie-publique.fr/fictif/avis', 'officielle'),
      source('partisans', 'https://partisans.example/tribune', 'defenseurs'),
      source('opposants', 'https://opposants.example/tribune', 'defenseurs'),
    ],
    situation: { text: 'Le nucléaire produit 68 % du total.', source: 'bilan', page: '8', excerpt: 'soit 68 %', value: 68, unit: '%', scope: 'France', year: 2025 },
    disagree: { text: 'Garder la règle pour tous.', sources: [{ source: 'opposants', excerpt: 'garder la règle pour tous' }, { source: 'avis', excerpt: 'garder la règle' }] },
    agree: { text: 'Changer la règle pour les suivants.', sources: [{ source: 'partisans', excerpt: 'changer la règle pour les suivants' }, { source: 'avis', excerpt: 'veulent la changer' }] },
    open: 'La date reste ouverte.',
    skipReminder: true,
    agreed: [],
    debated: [],
    checklist: { 'both-would-sign': true, 'goal-not-fact': true },
    reviews: [
      { role: 'neutralite', by: 'adrien', at: '2026-12-28', verdict: 'acceptee' },
      { role: 'partisan', by: 'relecture-partisan', at: '2026-12-28', verdict: 'acceptee' },
      { role: 'opposant', by: 'relecture-opposant', at: '2026-12-28', verdict: 'acceptee' },
      { role: 'exterieure', by: 'relecture-exterieure', at: '2026-12-28', verdict: 'acceptee' },
    ],
    ...overrides,
  };
}

export const EXPLANATION_GRID = [
  { id: 'both-would-sign', text: 'Critère fictif 1.' },
  { id: 'goal-not-fact', text: 'Critère fictif 2.' },
];

/** Contexte de la fixture minimale avec une explication conforme, au 2026-12-28. */
export function explanationContext(entry: ExplanationEntry = validExplanation()): RuleContext {
  const ctx = minimalContext();
  const documents = new Map(Object.values(EXPLANATION_DOCUMENTS).map((t) => [sha256(normalize(t)), normalize(t)]));
  ctx.corpus.contributors.push(...REVIEWERS.map((id) => ({ id, github: 'exemple' })));
  ctx.corpus.explanations.push({ file: entry.question, entry });
  ctx.corpus.explanationGrid = structuredClone(EXPLANATION_GRID);
  ctx.cache = { dir: 'fictif', read: (hash) => documents.get(hash) ?? null };
  ctx.today = '2026-12-28';
  return ctx;
}
