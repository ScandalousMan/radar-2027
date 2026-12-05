// Banque cœur (spec 010) : proposition déterministe (FR-005), contrôle de la liste (FR-006),
// rapport des paires question cœur × candidat déclaré et missions (FR-008).
// Position connue SANS cache (plan R2) : relue, valeur dans l'échelle, au moins une source, citation
// présente — le calcul est identique en local et en CI, où le cache des sources est absent.
// Paire « épuisée » : lacune NOT_FOUND / NO_PERSONAL_POSITION d'un journal 008 (R3) ; une position
// `draft` ou `contested` rend la paire « en relecture », ce qui prime sur « épuisée ».
import { allPositions, allQuestions } from './corpus';
import { searchedPairs } from './gaps';
import { isScaleValue } from './positions';
import type { Corpus, CoreBankEntry, Position, Question, Research } from './schema';

export const CORE_SIZE = 100;
export const CORE_SIZE_TOLERANCE = 4;
export const CORE_MIN_PER_THEME = 4;
/** Part des candidats déclarés à atteindre par question : 14 pour 17 (R5). */
export const CORE_TARGET_SHARE = 0.8;
export const CORE_REPORT_FILE_NAME = 'banque-coeur.json';

export type CoreParams = { size: number; tolerance: number; minPerTheme: number };
export const DEFAULT_CORE_PARAMS: CoreParams = { size: CORE_SIZE, tolerance: CORE_SIZE_TOLERANCE, minPerTheme: CORE_MIN_PER_THEME };

export type PairState = 'known' | 'review' | 'exhausted' | 'open';

const cmpId = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function coreTarget(declaredCount: number): number {
  return Math.ceil(CORE_TARGET_SHARE * declaredCount - 1e-9);
}

export function knownWithoutCache(p: Position): boolean {
  return p.status === 'reviewed' && isScaleValue(p.value) && p.sources.length > 0 && !!p.quote && !!p.quoteSource;
}

export function declaredCandidates(corpus: Corpus): string[] {
  return corpus.candidates
    .filter((c) => c.status === 'declared')
    .map((c) => c.id)
    .sort(cmpId);
}

function activeThemes(corpus: Corpus): string[] {
  return [...corpus.themes]
    .filter((t) => t.status === 'active')
    .sort((a, b) => a.order - b.order)
    .map((t) => t.id);
}

/** Couverture sans cache de chaque question active : candidats déclarés à position connue. */
export function coverageWithoutCache(corpus: Corpus): Map<string, Set<string>> {
  const declared = new Set(declaredCandidates(corpus));
  const out = new Map<string, Set<string>>();
  for (const { question } of allQuestions(corpus)) if (question.status === 'active') out.set(question.id, new Set());
  for (const { candidate, position } of allPositions(corpus)) {
    if (!declared.has(candidate) || !knownWithoutCache(position)) continue;
    out.get(position.question)?.add(candidate);
  }
  return out;
}

export type CoreProposal = { questions: Array<{ id: string; theme: string; subject: string; coverage: number }> };

/** Proposition FR-005 : `minPerTheme` enjeux distincts par thème par couverture décroissante, puis complément jusqu'à `size`. */
export function proposeCoreBank(corpus: Corpus, params: CoreParams = DEFAULT_CORE_PARAMS): CoreProposal {
  const coverage = coverageWithoutCache(corpus);
  const active = allQuestions(corpus)
    .map(({ question }) => question)
    .filter((q) => q.status === 'active' && q.subject)
    .map((q) => ({ id: q.id, theme: q.themes[0]!, subject: q.subject!, coverage: coverage.get(q.id)!.size }))
    .sort((a, b) => b.coverage - a.coverage || cmpId(a.id, b.id));
  const chosen: CoreProposal['questions'] = [];
  const subjects = new Set<string>();
  const take = (q: (typeof active)[number]) => {
    chosen.push(q);
    subjects.add(q.subject);
  };
  for (const theme of activeThemes(corpus)) {
    let n = 0;
    for (const q of active) {
      if (n >= params.minPerTheme) break;
      if (q.theme !== theme || subjects.has(q.subject)) continue;
      take(q);
      n++;
    }
  }
  for (const q of active) {
    if (chosen.length >= params.size) break;
    if (!subjects.has(q.subject)) take(q);
  }
  return { questions: chosen };
}

/** Entrées en vigueur (sans date de sortie). */
export function currentCore(entries: readonly CoreBankEntry[]): CoreBankEntry[] {
  return entries.filter((e) => !e.removedAt);
}

export type CoreIssue = { kind: 'question' | 'theme' | 'bank'; id: string; message: string };

/** Contrôle FR-006 de la liste. */
export function checkCoreBank(corpus: Corpus, entries: readonly CoreBankEntry[], params: CoreParams = DEFAULT_CORE_PARAMS): CoreIssue[] {
  const issues: CoreIssue[] = [];
  const questions = new Map<string, Question>(allQuestions(corpus).map(({ question }) => [question.id, question]));
  const seen = new Set<string>();
  const subjectOwner = new Map<string, string>();
  const perTheme = new Map<string, number>(activeThemes(corpus).map((t) => [t, 0]));
  for (const e of entries) {
    const err = (message: string) => issues.push({ kind: 'question', id: e.question, message: `${e.question} : ${message}` });
    if (seen.has(e.question)) err('inscrite deux fois');
    seen.add(e.question);
    if (!!e.removedAt !== !!e.reason) err('date de sortie et motif doivent être donnés ensemble');
    const q = questions.get(e.question);
    if (e.removedAt) continue;
    if (!q) {
      err('question inconnue du corpus');
      continue;
    }
    if (q.status !== 'active') {
      err(`question au statut ${q.status} (active attendue)`);
      continue;
    }
    if (q.subject) {
      const owner = subjectOwner.get(q.subject);
      if (owner) err(`même enjeu (${q.subject}) que ${owner}`);
      else subjectOwner.set(q.subject, q.id);
    }
    const theme = q.themes[0]!;
    perTheme.set(theme, (perTheme.get(theme) ?? 0) + 1);
  }
  for (const [theme, n] of perTheme)
    if (n < params.minPerTheme) issues.push({ kind: 'theme', id: theme, message: `thème ${theme} : ${n} question(s) cœur (au moins ${params.minPerTheme})` });
  const size = currentCore(entries).length;
  if (size < params.size - params.tolerance || size > params.size + params.tolerance)
    issues.push({ kind: 'bank', id: 'banque-coeur', message: `banque cœur de ${size} questions (attendu ${params.size - params.tolerance} à ${params.size + params.tolerance})` });
  return issues;
}

export type CoreReport = {
  declared: number;
  target: number;
  size: number;
  atTarget: number;
  saturated: number;
  distribution: Record<string, number>;
  candidates: Array<{ id: string; known: number; review: number; exhausted: number; open: number }>;
  questions: Array<{ id: string; theme: string; coverage: number; review: number; exhausted: number; open: number }>;
  pairs: Array<{ question: string; candidate: string; state: PairState; journal?: string }>;
  missions: Array<{ candidate: string; theme: string; questions: string[] }>;
};

/** Rapport FR-008 sur les entrées en vigueur (questions inconnues ignorées : la règle CORE les signale). */
export function computeCoreReport(corpus: Corpus, research: Research | undefined): CoreReport {
  const declared = declaredCandidates(corpus);
  const target = coreTarget(declared.length);
  const questions = new Map<string, Question>(allQuestions(corpus).map(({ question }) => [question.id, question]));
  const ids = currentCore(corpus.coreBank ?? [])
    .map((e) => e.question)
    .filter((id) => questions.has(id))
    .sort(cmpId);
  const known = new Set<string>();
  const review = new Set<string>();
  const key = (c: string, q: string) => `${c}\u0000${q}`;
  for (const { candidate, position } of allPositions(corpus)) {
    if (knownWithoutCache(position)) known.add(key(candidate, position.question));
    else if (position.status !== 'reviewed') review.add(key(candidate, position.question));
  }
  const searched = searchedPairs(research);

  const pairs: CoreReport['pairs'] = [];
  const byCandidate = new Map(declared.map((c) => [c, { id: c, known: 0, review: 0, exhausted: 0, open: 0 }]));
  const qRows: CoreReport['questions'] = [];
  for (const q of ids) {
    const row = { id: q, theme: questions.get(q)!.themes[0]!, coverage: 0, review: 0, exhausted: 0, open: 0 };
    for (const c of declared) {
      const k = key(c, q);
      const s = searched.get(k);
      const state: PairState = known.has(k) ? 'known' : review.has(k) ? 'review' : s ? 'exhausted' : 'open';
      pairs.push({ question: q, candidate: c, state, ...(state === 'exhausted' ? { journal: s!.journal } : {}) });
      const field = state === 'known' ? 'known' : state;
      byCandidate.get(c)![field]++;
      if (state === 'known') row.coverage++;
      else row[state]++;
    }
    qRows.push(row);
  }
  const distribution: Record<string, number> = {};
  for (const r of qRows) distribution[String(r.coverage)] = (distribution[String(r.coverage)] ?? 0) + 1;
  const candidates = [...byCandidate.values()].sort((a, b) => a.known - b.known || cmpId(a.id, b.id));
  const rank = new Map(candidates.map((c, i) => [c.id, i]));
  const coverageOf = new Map(qRows.map((r) => [r.id, r.coverage]));

  const missionMap = new Map<string, { candidate: string; theme: string; questions: string[] }>();
  for (const p of pairs) {
    if (p.state !== 'open') continue;
    const theme = questions.get(p.question)!.themes[0]!;
    const k = key(p.candidate, theme);
    const m = missionMap.get(k) ?? { candidate: p.candidate, theme, questions: [] };
    m.questions.push(p.question);
    missionMap.set(k, m);
  }
  const gap = (q: string) => Math.max(0, target - coverageOf.get(q)!);
  const missions = [...missionMap.values()]
    .map((m) => ({ ...m, questions: [...m.questions].sort((a, b) => gap(a) - gap(b) || cmpId(a, b)) }))
    .sort((a, b) => rank.get(a.candidate)! - rank.get(b.candidate)! || b.questions.length - a.questions.length || cmpId(a.theme, b.theme));

  return {
    declared: declared.length,
    target,
    size: ids.length,
    atTarget: qRows.filter((r) => r.coverage >= target).length,
    saturated: qRows.filter((r) => r.coverage < target && r.coverage + r.exhausted === declared.length).length,
    distribution,
    candidates,
    questions: qRows,
    pairs,
    missions,
  };
}

export function serializeCoreReport(report: CoreReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function renderCoreMarkdown(report: CoreReport, labels: ReadonlyMap<string, string> = new Map()): string {
  const name = (id: string) => labels.get(id) ?? id;
  const counts = { known: 0, review: 0, exhausted: 0, open: 0 };
  for (const p of report.pairs) counts[p.state]++;
  const lines = [
    '# Banque cœur — avancement',
    '',
    `${report.size} questions cœur × ${report.declared} candidats déclarés = ${report.pairs.length} paires. Objectif : au moins ${report.target} candidats renseignés par question.`,
    '',
    `- Questions à l’objectif : **${report.atTarget}** / ${report.size} ; saturées sous l’objectif (le reste épuisé) : ${report.saturated}.`,
    `- Paires : ${counts.known} renseignées, ${counts.review} en relecture, ${counts.exhausted} épuisées, ${counts.open} ouvertes.`,
    '',
    '## Distribution de la couverture',
    '',
    '| Candidats renseignés | Questions |',
    '|---|---|',
    ...Object.entries(report.distribution)
      .sort((a, b) => Number(b[0]) - Number(a[0]))
      .map(([c, n]) => `| ${c} | ${n} |`),
    '',
    '## Candidats',
    '',
    '| Candidat | Renseignées | En relecture | Épuisées | Ouvertes |',
    '|---|---|---|---|---|',
    ...report.candidates.map((c) => `| ${name(c.id)} | ${c.known} | ${c.review} | ${c.exhausted} | ${c.open} |`),
    '',
    '## Missions (candidats les moins couverts d’abord)',
    '',
  ];
  report.missions.forEach((m, i) => lines.push(`${i + 1}. **${name(m.candidate)} × ${name(m.theme)}** (${m.questions.length}) : ${m.questions.join(', ')}`));
  lines.push('');
  return lines.join('\n');
}
