// Projection d'affichage du classement (data-model.md § 2, § 4, § 7 ; R3).
// FR-001, FR-002, FR-004, FR-007, FR-008, FR-011 à FR-019, FR-033 : le rang, l'ordre, la bande
// et les pourcentages viennent tels quels du `Scoreboard` du cœur ; ce module trie pour
// l'affichage, compte et traduit des identifiants, sans recalculer aucun score (principe III).
import { candidateSummary, evidenceLevelFromCode, exemplarityReport, positionGaps, rankingTightness, subjectScores, unrankedReason, type Answer, type BankExemplarity, type CandidateExemplarity, type CandidateScore, type DateWithPrecision, type PositionCell, type QuestionScore, type SubjectScore, type ThemeScore } from '@/core';
import { agreementOf } from './agreement';
import {
  MAX_COMPARED,
  MIN_RADAR_AXES,
  OTHERS_KEY,
  type CandidateSheet,
  type ComparisonDetailView,
  type ComparisonView,
  type DifferencesView,
  type ExElementView,
  type ExemplarityView,
  type ExSourceView,
  type InsufficientRow,
  type QuestionGroup,
  type QuestionRow,
  type RadarView,
  type RankingRow,
  type ReadyData,
  type ResultsView,
  type SeriesSlot,
  type SkippedRow,
  type SummaryRow,
  type SummaryView,
  type ThemeKey,
  type ThemeRow,
} from './types';

function allScores(data: ReadyData): readonly CandidateScore[] {
  return [...data.board.ranked, ...data.board.insufficient];
}

export function isWithdrawn(data: ReadyData, id: string): boolean {
  return data.prior !== null && data.prior.withdrawnIds.includes(id);
}

/** Vrai si un autre candidat classé partage le rang (FR-004). */
function isTied(data: ReadyData, score: CandidateScore): boolean {
  return score.rank !== null && data.board.ranked.some((other) => other !== score && other.rank === score.rank);
}

export function themeLabel(data: ReadyData, index: number): string {
  return data.themes[index]?.label ?? data.bank.themes[index]!.label;
}

function priorityIndices(data: ReadyData): readonly number[] {
  return data.state.priorities.map((id) => data.bank.themeIndexById.get(id)!).sort((a, b) => a - b);
}

/** Lignes de thème dans l'ordre FR-011 : sujets clés (canonique), puis les autres (ou `others`). */
export function orderedThemeKeys(data: ReadyData): readonly ThemeKey[] {
  const prio = priorityIndices(data);
  const prioIds = prio.map((i) => data.bank.themes[i]!.id);
  if (data.state.mode === 'short') return [...prioIds, OTHERS_KEY];
  const others = data.bank.themes.filter((t) => !prio.includes(t.index)).map((t) => t.id);
  return [...prioIds, ...others];
}

/** Sujets de la banque avec leur score et leurs réponses, sujets clés d'abord, dans les deux modes. */
function subjectLines(data: ReadyData, score: CandidateScore): readonly { readonly subject: SubjectScore; readonly row: ThemeRow }[] {
  const priority = new Set(priorityIndices(data));
  const answered = data.bank.themes.map(() => 0);
  for (const q of score.questions) {
    if (typeof q.answer !== 'number') continue;
    for (const t of data.bank.questionById.get(q.questionId)!.themeIndices) answered[t]!++;
  }
  const subjects = subjectScores(data.bank, priority, score.questions);
  return [...subjects.filter((s) => s.priority), ...subjects.filter((s) => !s.priority)].map((subject) => ({
    subject,
    row: { key: subject.themeId, label: themeLabel(data, subject.themeIndex), priority: subject.priority, percent: subject.score?.percent ?? null, known: subject.count, answered: answered[subject.themeIndex]! },
  }));
}

/** Résumé d'un candidat (017) : le choix et l'ordre des sujets viennent du cœur. */
function summaryOf(data: ReadyData, score: CandidateScore): SummaryView | null {
  const lines = subjectLines(data, score);
  const rowOf = new Map(lines.map((l) => [l.subject.themeId, l.row]));
  const { priorities, most, least, flat, empty } = candidateSummary(lines.map((l) => l.subject));
  if (empty) return null;
  const toRow = ({ themeId }: SubjectScore): SummaryRow => {
    const { label, percent, known, answered } = rowOf.get(themeId)!;
    return { subjectId: themeId, label, percent, count: known, hasQuestions: answered > 0 };
  };
  return { priorities: priorities.map(toRow), most: most.map(toRow), least: least.map(toRow), flat };
}

const collator = new Intl.Collator('fr');

export function resultsView(data: ReadyData): ResultsView {
  const { board, state } = data;
  const ranking: RankingRow[] = board.ranked.map((s) => ({
    candidateId: s.candidate.id,
    name: s.candidate.name,
    rank: s.rank!,
    tied: isTied(data, s),
    percent: s.global!.percent,
    band: s.band!,
    withdrawn: isWithdrawn(data, s.candidate.id),
    summary: summaryOf(data, s),
  }));
  const insufficient: InsufficientRow[] = board.insufficient.map((s) => ({
    candidateId: s.candidate.id,
    name: s.candidate.name,
    reason: unrankedReason(s)!,
    coverage: data.coverage[s.candidate.id] ?? 0,
    withdrawn: isWithdrawn(data, s.candidate.id),
    summary: summaryOf(data, s),
  }));
  // Ordre alphabétique : aucune place ne situe un non classé par rapport aux autres (017, FR-007).
  insufficient.sort((a, b) => collator.compare(a.name, b.name) || (a.candidateId < b.candidateId ? -1 : 1));
  const { closeCount, allMixed } = rankingTightness(board.ranked);
  return {
    header: {
      priorities: priorityIndices(data).map((i) => themeLabel(data, i)),
      mode: state.mode,
      answeredCount: board.answeredCount,
      // Le bloc d'Exemplarité, facultatif, n'est pas compté (011).
      totalCount: state.answers.length - data.bank.exemplarity.questions.length,
    },
    ranking,
    insufficient,
    noneRanked: ranking.length === 0,
    // Le premier est toujours compris : il faut au moins un autre candidat pour un classement serré.
    tight: closeCount >= 2 ? { count: closeCount } : null,
    mixed: allMixed ? { count: ranking.length } : null,
    prior: data.prior ? { publishedAt: data.prior.publishedAt, withdrawnCount: data.prior.withdrawnIds.length } : null,
  };
}

function keyOf(theme: ThemeScore): ThemeKey {
  return theme.kind === 'others' ? OTHERS_KEY : theme.themeId;
}

/** Thèmes de la question comptés dans une ligne : le thème lui-même, ou tout thème non prioritaire pour `others`. */
function questionInRow(data: ReadyData, questionId: string, key: ThemeKey, prio: readonly number[]): boolean {
  const indices = data.bank.questionById.get(questionId)!.themeIndices;
  if (key === OTHERS_KEY) return indices.some((t) => !prio.includes(t));
  return indices.includes(data.bank.themeIndexById.get(key)!);
}

function themeRows(data: ReadyData, score: CandidateScore): ThemeRow[] {
  const prio = priorityIndices(data);
  const byKey = new Map(score.themes.map((t) => [keyOf(t), t]));
  return orderedThemeKeys(data).map((key) => {
    const theme = byKey.get(key)!;
    const answered = score.questions.filter((q) => typeof q.answer === 'number' && questionInRow(data, q.questionId, key, prio)).length;
    return {
      key,
      label: key === OTHERS_KEY ? '' : themeLabel(data, data.bank.themeIndexById.get(key)!),
      priority: theme.kind === 'theme' && theme.priority,
      percent: theme.score?.percent ?? null,
      known: theme.count,
      answered,
    };
  });
}

function cellValue(cell: PositionCell) {
  return cell === null ? { position: null, evidence: null } : { position: cell[0], evidence: evidenceLevelFromCode[cell[1]] };
}

function labelsOf(data: ReadyData, questionId: string): string[] {
  return data.bank.questionById.get(questionId)!.themeIndices.map((i) => themeLabel(data, i));
}

function questionRow(data: ReadyData, q: QuestionScore): QuestionRow {
  const text = data.bank.questionById.get(q.questionId)!.text;
  const answer = q.answer as QuestionRow['answer'];
  if ('concordance' in q) {
    return { questionId: q.questionId, text, themeLabels: labelsOf(data, q.questionId), answer, position: q.candidatePosition![0], agreement: agreementOf(q.concordance), evidence: evidenceLevelFromCode[q.level] };
  }
  return { questionId: q.questionId, text, themeLabels: labelsOf(data, q.questionId), answer, position: null, agreement: null, evidence: null };
}

export function candidateSheet(data: ReadyData, candidateId: string): CandidateSheet | null {
  const score = allScores(data).find((s) => s.candidate.id === candidateId);
  if (!score) return null;
  const lines = subjectLines(data, score);
  const answered = score.questions
    .filter((q) => typeof q.answer === 'number')
    .map((q) => ({ row: questionRow(data, q), subjects: data.bank.questionById.get(q.questionId)!.themeIndices }));
  const groups: QuestionGroup[] = lines
    .filter(({ row }) => row.answered > 0)
    .map(({ subject: { themeIndex }, row: { key, label, priority } }) => ({
      key,
      label,
      priority,
      questions: answered.filter((q) => q.subjects[0] === themeIndex).map((q) => q.row),
      alsoCounts: answered.filter((q) => q.subjects.indexOf(themeIndex) > 0).map(({ row: { questionId, text } }) => ({ questionId, text })),
    }));
  const skipped: SkippedRow[] = score.questions
    .filter((q) => q.answer === 'skipped')
    .map((q) => ({ questionId: q.questionId, text: data.bank.questionById.get(q.questionId)!.text, themeLabels: labelsOf(data, q.questionId), ...cellValue(q.candidatePosition) }));
  return {
    candidateId,
    name: score.candidate.name,
    party: score.candidate.party,
    status: score.status,
    rank: score.rank,
    tied: isTied(data, score),
    band: score.band,
    percent: score.status === 'ranked' ? score.global!.percent : null,
    reason: unrankedReason(score),
    withdrawn: isWithdrawn(data, candidateId),
    themes: themeRows(data, score),
    others: data.state.mode === 'short' ? lines.filter((l) => !l.subject.priority).map((l) => l.row) : [],
    groups,
    skipped,
    unansweredCount: score.questions.filter((q) => q.answer === 'unanswered').length,
  };
}

/** Comparaison de 2 à 4 candidats ; l'emplacement de série suit l'ordre d'ajout (FR-019, FR-039). */
export function comparisonView(data: ReadyData, ids: readonly string[]): ComparisonView {
  const sheets = ids.map((id) => candidateSheet(data, id)).filter((s): s is CandidateSheet => s !== null).slice(0, MAX_COMPARED);
  const columns = sheets.map((s, i) => ({ candidateId: s.candidateId, name: s.name, slot: (i + 1) as SeriesSlot, global: s.percent }));
  const template = sheets[0]?.themes ?? [];
  const rows = template.map((t, r) => ({ key: t.key, label: t.label, priority: t.priority, values: sheets.map((s) => s.themes[r]!.percent) }));
  return { columns, rows };
}

/**
 * Radar de 1 à 4 candidats (011, FR-017 à FR-021). Axes en ordre canonique des thèmes en mode complet
 * (la forme reste comparable d'un répondant à l'autre), sujets clés puis « autres » en mode court.
 * `null` si aucun candidat n'a au moins 3 thèmes calculables : la vue garde alors ses barres.
 */
export function radarView(data: ReadyData, ids: readonly string[], slots?: readonly SeriesSlot[]): RadarView | null {
  // L'emplacement est lu avant d'écarter les ids inconnus : `slots` est aligné sur `ids` (015).
  const placed = ids
    .flatMap((id, i) => {
      const sheet = candidateSheet(data, id);
      return sheet ? [{ sheet, slot: slots?.[i] }] : [];
    })
    .slice(0, MAX_COMPARED);
  const sheets = placed.map((p) => p.sheet);
  if (!sheets.some((s) => s.themes.filter((t) => t.percent !== null).length >= MIN_RADAR_AXES)) return null;
  const rank = (key: ThemeKey) => data.bank.themeIndexById.get(key) ?? data.bank.themes.length;
  const order = sheets[0]!.themes.map((_, i) => i).sort((a, b) => rank(sheets[0]!.themes[a]!.key) - rank(sheets[0]!.themes[b]!.key));
  return {
    axes: order.map((i) => {
      const { key, label, priority } = sheets[0]!.themes[i]!;
      return { key, label, priority };
    }),
    series: placed
      .map(({ sheet, slot }, i) => ({ slot: slot ?? ((i + 1) as SeriesSlot), name: sheet.name, values: order.map((j) => sheet.themes[j]!.percent) }))
      .sort((a, b) => a.slot - b.slot),
  };
}

/**
 * Détail par question de la comparaison (012, T036) : mêmes groupes que la fiche (chaque question
 * une seule fois, sous son thème principal), une cellule par candidat dans l'ordre des colonnes.
 * Un groupe sans question écrite n'aurait rien à déplier : il est écarté (017).
 */
export function comparisonDetail(data: ReadyData, ids: readonly string[]): ComparisonDetailView {
  const sheets = ids.map((id) => candidateSheet(data, id)).filter((s): s is CandidateSheet => s !== null).slice(0, MAX_COMPARED);
  const byId = sheets.map((s) => new Map(s.groups.flatMap((g) => g.questions).map((q) => [q.questionId, q])));
  return (sheets[0]?.groups ?? []).filter((g) => g.questions.length > 0).map((group) => ({
    key: group.key,
    label: group.label,
    questions: group.questions.map((q) => ({
      questionId: q.questionId,
      text: q.text,
      answer: q.answer,
      cells: sheets.map((s, i) => {
        const own = byId[i]!.get(q.questionId)!;
        return { candidateId: s.candidateId, name: s.name, slot: (i + 1) as SeriesSlot, position: own.position, agreement: own.agreement, evidence: own.evidence };
      }),
    })),
  }));
}

/**
 * Questions qui séparent deux candidats classés (017, FR-008) : choix et ordre viennent du cœur.
 * Sans paire, ou si elle n'est plus valable, les deux premiers du classement. `null` avec moins de deux classés.
 */
export function differencesView(data: ReadyData, pair?: readonly [string, string] | null): DifferencesView | null {
  const { ranked } = data.board;
  if (ranked.length < 2) return null;
  const chosen = (pair ?? []).flatMap((id) => ranked.find((s) => s.candidate.id === id) ?? []);
  const [a, b] = chosen.length === 2 && chosen[0] !== chosen[1] ? [chosen[0]!, chosen[1]!] : [ranked[0]!, ranked[1]!];
  const { gaps, shared } = positionGaps(data.bank, new Set(priorityIndices(data)), a, b);
  const cell = ({ candidate, questions }: CandidateScore, slot: SeriesSlot, questionId: string) => ({
    candidateId: candidate.id,
    name: candidate.name,
    slot,
    ...cellValue(questions.find((q) => q.questionId === questionId)!.candidatePosition),
  });
  return {
    options: ranked.map(({ candidate: { id, name } }) => ({ id, name })),
    pair: [a.candidate.id, b.candidate.id],
    state: gaps.length > 0 ? 'gaps' : shared > 0 ? 'same' : 'nothing-shared',
    questions: gaps.map(({ questionId, answer }) => ({
      questionId,
      text: data.bank.questionById.get(questionId)!.text,
      answer,
      cells: [cell(a, 1, questionId), cell(b, 2, questionId)],
    })),
  };
}

/** `2026-05-14` → `14/05/2026`, `2026-05` → `05/2026`, `2026` → `2026`. */
export function shortDate(date: string): string {
  return date.split('-').reverse().join('/');
}

function elementView(element: CandidateExemplarity['elements'][number], sources: BankExemplarity['sources']): ExElementView {
  const source = (id: string): ExSourceView => {
    const s = sources.get(id)!;
    return { title: s.title, url: s.url, date: shortDate(s.publishedAt.date) };
  };
  const on = (d: DateWithPrecision) => shortDate(d.date);
  const { support, officialAnnouncement } = element;
  return {
    id: element.id,
    category: element.category,
    stage: element.stage ?? null,
    domain: element.domain,
    strength: element.strength,
    qualification: element.qualification,
    court: element.court,
    date: on(element.date),
    sentence: element.sentence ?? null,
    announcement: officialAnnouncement ? { by: officialAnnouncement.by, date: shortDate(officialAnnouncement.at) } : null,
    support: support
      ? {
          quote: support.quote,
          date: shortDate(support.at),
          source: source(support.quoteSource),
          supported: { name: support.supported.name, qualification: support.supported.qualification, court: support.supported.court, date: on(support.supported.date) },
        }
      : null,
    sources: element.sources.map((s) => ({ ...source(s.source), nature: s.nature })),
    verifiedAt: shortDate(element.verifiedAt),
  };
}

/**
 * Rubrique Exemplarité (011, FR-014) ; `null` si la version courante n'a pas de bloc. Les faits sont
 * toujours ceux de la version **courante**, même pour un ancien lien : une procédure close depuis ne
 * doit plus être affichée (FR-012). Les réponses d'un ancien lien sont rapprochées par identifiant de
 * question. Le score, lui, reste celui de la version du lien.
 */
export function exemplarityView(data: ReadyData): ExemplarityView | null {
  const { bank } = data.currentBank;
  const { questions, sources } = bank.exemplarity;
  if (questions.length === 0) return null;
  const linked = data.bank.exemplarity.questions;
  const political = data.state.answers.length - linked.length;
  const byId = new Map(linked.map((q, i) => [q.id, data.state.answers[political + i]!]));
  const answers = questions.map((q): Answer => byId.get(q.id) ?? 'unanswered');
  const report = exemplarityReport(bank, { items: [], exemplarity: questions }, answers);
  const names = new Map(bank.candidates.map((c) => [c.id, c.name]));
  return {
    candidates: report.candidates.map((c) => ({
      candidateId: c.candidateId,
      name: names.get(c.candidateId)!,
      checkedAt: shortDate(c.checkedAt),
      elements: c.elements.map((e) => elementView(e, sources)),
      matches: c.matches.map((m) => m.elementIds),
    })),
    requirements: report.requirements.map((r) => ({ principle: r.question.principle, intensity: r.intensity })),
    blockUnanswered: report.blockUnanswered,
    currentFacts: data.bank.version !== bank.version,
  };
}
