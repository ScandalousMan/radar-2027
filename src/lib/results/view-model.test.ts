// @vitest-environment node
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bankFromDataset, bandOf, candidateSummary, EXAMPLE_A, EXAMPLE_B, positionGaps, selectionSize, selectQuestions, subjectScores, unrankedReason, type CandidateScore, type MainDataset, type Mode, type ScoreExample } from '@/core';
import { syntheticDatasetRules45 } from '@/core/bank/fixtures';
import { questionnaireBankFrom } from '@/lib/questionnaire/bank-view';
import { exemplarityReady, fakeBoard, readyFrom, SYNTH_PRIORITIES, syntheticReady } from './fixtures';
import { MIXED_RANGE, OTHERS_KEY, type ReadyData, type SummaryRow } from './types';
import { candidateSheet, comparisonDetail, comparisonView, differencesView, exemplarityView, orderedThemeKeys, radarView, resultsView, shortDate } from './view-model';

const fromExample = (ex: ScoreExample) => readyFrom(ex.bank, ex.selection, ex.state);

describe('resultsView — exemples chiffrés de la 003 (SC-001)', () => {
  it.each([EXAMPLE_A, EXAMPLE_B])('$title : rang, pourcentage tronqué et bande du cœur', (ex) => {
    const view = resultsView(fromExample(ex));
    expect(view.ranking).toEqual([{ candidateId: 'cand', name: 'cand', rank: 1, tied: false, percent: ex.expected.global.percent, band: ex.expected.band, withdrawn: false, summary: expect.anything() }]);
    expect(view.insufficient).toEqual([]);
    expect(view.noneRanked).toBe(false);
    expect(view.header).toEqual({ priorities: [ex.state.priorities[0]], mode: 'full', answeredCount: ex.expected.coverage.answered, totalCount: ex.state.answers.length });
  });

  it('exemple A : la fiche reprend les thèmes, la couverture et les paliers', () => {
    const sheet = candidateSheet(fromExample(EXAMPLE_A), 'cand')!;
    expect(sheet.themes).toEqual([
      { key: 'economie', label: 'economie', priority: true, percent: 62, known: 2, answered: 2 },
      { key: 'sante', label: 'sante', priority: false, percent: null, known: 1, answered: 2 },
    ]);
    const rows = sheet.groups.flatMap((g) => g.questions);
    expect(rows.map((r) => [r.questionId, r.agreement, r.position])).toEqual([
      ['q1', 'close', 1],
      ['q2', 'intermediate', 1],
      ['q3', 'identical', 2],
      ['q4', null, null],
    ]);
    expect(rows[0]!.evidence).toBe('programme');
    expect(sheet.percent).toBe(62);
    expect(sheet.band).toBe('rather-aligned');
  });
});

describe('resultsView — classements construits', () => {
  const base = syntheticReady('short', () => 1);
  const withBoard = (percents: number[]) => ({ ...base, board: fakeBoard(base.board, percents) });

  it('ex æquo 1, 1, 3', () => {
    const rows = resultsView(withBoard([70, 70, 50])).ranking;
    expect(rows.map((r) => [r.rank, r.tied])).toEqual([
      [1, true],
      [1, true],
      [3, false],
    ]);
  });

  it('tous ex æquo', () => {
    expect(resultsView(withBoard([55, 55, 55])).ranking.every((r) => r.rank === 1 && r.tied)).toBe(true);
  });

  it('un seul classé', () => {
    expect(resultsView(withBoard([81])).ranking).toMatchObject([{ rank: 1, tied: false, band: 'very-aligned' }]);
  });

  it('aucun classé ⇒ noneRanked', () => {
    expect(resultsView(withBoard([])).noneRanked).toBe(true);
  });

  it.each([
    { cas: 'le premier est détaché', percents: [81, 75, 60], tight: null, mixed: null },
    { cas: 'serré, premier compris', percents: [72, 70, 67, 66], tight: { count: 3 }, mixed: null },
    { cas: 'tous mitigés sans être serrés', percents: [59, 53, 40], tight: null, mixed: { count: 3 } },
    { cas: 'les deux', percents: [55, 52, 41], tight: { count: 2 }, mixed: { count: 3 } },
    { cas: 'ex æquo', percents: [90, 90], tight: { count: 2 }, mixed: null },
    { cas: 'un seul classé, mitigé', percents: [50], tight: null, mixed: { count: 1 } },
    { cas: 'un seul classé, non mitigé', percents: [81], tight: null, mixed: null },
    { cas: 'aucun classé', percents: [], tight: null, mixed: null },
  ])('encart du classement (017, FR-010) : $cas', ({ percents, tight, mixed }) => {
    const view = resultsView(withBoard(percents));
    expect(view.tight).toEqual(tight);
    expect(view.mixed).toEqual(mixed);
  });

  it('bornes de « mitigé » : celles des bandes du cœur', () => {
    expect([MIXED_RANGE.min - 1, MIXED_RANGE.min, MIXED_RANGE.max, MIXED_RANGE.max + 1].map(bandOf)).toEqual(['distant', 'mixed', 'mixed', 'rather-aligned']);
  });

  it('pourcentage jamais recalculé : identique à global.percent', () => {
    for (const row of resultsView(base).ranking) {
      const score = base.board.ranked.find((s) => s.candidate.id === row.candidateId)!;
      expect(row.percent).toBe(score.global!.percent);
      expect(row.band).toBe(score.band);
      expect(row.rank).toBe(score.rank);
    }
  });
});

describe('données insuffisantes', () => {
  // Trois réponses seulement : aucun sujet clé n'a deux questions exploitables.
  const data = syntheticReady('short', (i) => (i < 3 ? 1 : 'unanswered'));

  it('aucun classé, raison du cœur pour chacun', () => {
    const view = resultsView(data);
    expect(view.noneRanked).toBe(true);
    expect(view.insufficient.length).toBe(22);
    for (const row of view.insufficient) {
      const score = data.board.insufficient.find((s) => s.candidate.id === row.candidateId)!;
      expect(row.reason).toEqual(unrankedReason(score));
      expect(row).not.toHaveProperty('unknown');
    }
  });

  it('ordre alphabétique français, puis identifiant ; ordre du tableau de scores inchangé', () => {
    const names = ['Zoé', 'Émile', 'Eva', 'Anne', 'Zoé'];
    const insufficient = data.board.insufficient.slice(0, 5).map((s, i) => ({ ...s, candidate: { ...s.candidate, name: names[i]!, id: `x${9 - i}` } }));
    const before = insufficient.map((s) => s.candidate.id);
    const view = resultsView({ ...data, board: { ...data.board, insufficient } });
    expect(view.insufficient.map((r) => [r.name, r.candidateId])).toEqual([['Anne', 'x6'], ['Émile', 'x8'], ['Eva', 'x7'], ['Zoé', 'x5'], ['Zoé', 'x9']]);
    expect(insufficient.map((s) => s.candidate.id)).toEqual(before);
  });

  it('sans sujet avec score : aucun résumé, la raison seule', () => {
    const none = resultsView(syntheticReady('short', () => 'skipped'));
    expect(none.insufficient.length).toBe(22);
    for (const row of none.insufficient) expect(row).toMatchObject({ summary: null, reason: { kind: 'no-answer' } });
  });

  it('raison dans la fiche d’un non classé, absente pour un classé', () => {
    const score = data.board.insufficient[0]!;
    expect(candidateSheet(data, score.candidate.id)!.reason).toEqual(unrankedReason(score));
    const ranked = syntheticReady('short', () => 1);
    expect(candidateSheet(ranked, ranked.board.ranked[0]!.candidate.id)!.reason).toBeNull();
  });

  it('fiche d’un insuffisant : ni rang ni pourcentage global', () => {
    const sheet = candidateSheet(data, data.board.insufficient[0]!.candidate.id)!;
    expect(sheet).toMatchObject({ status: 'insufficient-data', rank: null, percent: null, band: null, unansweredCount: 22 });
  });
});

describe('fiche et ordre des thèmes', () => {
  it('mode court : sujets clés puis la ligne others', () => {
    const data = syntheticReady('short', () => 2);
    expect(orderedThemeKeys(data)).toEqual([...SYNTH_PRIORITIES, OTHERS_KEY]);
    const sheet = candidateSheet(data, 'c00')!;
    expect(sheet.themes.map((t) => [t.key, t.priority])).toEqual([...SYNTH_PRIORITIES.map((id) => [id, true]), [OTHERS_KEY, false]]);
    expect(sheet.themes.at(-1)!.label).toBe('');
  });

  it('mode complet : sujets clés puis les 12 autres en ordre canonique', () => {
    const data = syntheticReady('full', () => 0, ['t02', 't05', 't08']);
    const keys = orderedThemeKeys(data);
    expect(keys.slice(0, 3)).toEqual(['t02', 't05', 't08']);
    expect(keys.slice(3)).toEqual(Array.from({ length: 16 }, (_, i) => `t${String(i).padStart(2, '0')}`).filter((id) => !['t02', 't05', 't08'].includes(id)));
  });

  it('chaque question répondue apparaît une seule fois (y compris à deux thèmes)', () => {
    const data = syntheticReady('full', (i) => ([-2, -1, 0, 1, 2] as const)[i % 5]!, ['t02', 't05', 't08']);
    const sheet = candidateSheet(data, 'c03')!;
    const ids = sheet.groups.flatMap((g) => g.questions.map((q) => q.questionId));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(100);
    const twoThemes = sheet.groups.flatMap((g) => g.questions).filter((q) => q.themeLabels.length === 2);
    expect(twoThemes.length).toBeGreaterThan(0);
    // Groupes dans l'ordre des thèmes de la fiche.
    const order = sheet.themes.map((t) => t.key);
    const groupOrder = sheet.groups.map((g) => order.indexOf(g.key));
    expect([...groupOrder].sort((a, b) => a - b)).toEqual(groupOrder);
  });

  it('couverture par thème : known = questions exploitables, answered = questions répondues du thème', () => {
    const data = syntheticReady('full', () => 1, ['t02', 't05', 't08']);
    const score = data.board.ranked.concat(data.board.insufficient).find((s) => s.candidate.id === 'c01')!;
    const sheet = candidateSheet(data, 'c01')!;
    for (const row of sheet.themes) {
      const theme = score.themes.find((t) => t.kind === 'theme' && t.themeId === row.key)!;
      expect(row.known).toBe(theme.count);
      expect(row.known).toBeLessThanOrEqual(row.answered);
    }
  });

  it('questions passées et non répondues', () => {
    const data = syntheticReady('short', (i) => (i < 5 ? 'skipped' : i < 8 ? 'unanswered' : 1));
    const sheet = candidateSheet(data, 'c02')!;
    expect(sheet.skipped).toHaveLength(5);
    expect(sheet.unansweredCount).toBe(3);
    expect(sheet.groups.flatMap((g) => g.questions)).toHaveLength(17);
    expect(sheet.skipped.every((s) => !('agreement' in s))).toBe(true);
  });

  it('candidat inconnu ⇒ null', () => {
    expect(candidateSheet(syntheticReady('short', () => 1), 'zz')).toBeNull();
  });
});

describe('comparaison', () => {
  const data = syntheticReady('short', () => 1);

  it('2 colonnes, emplacements dans l’ordre d’ajout, lignes dans l’ordre de la fiche', () => {
    const view = comparisonView(data, ['c05', 'c01']);
    expect(view.columns.map((c) => [c.candidateId, c.slot])).toEqual([
      ['c05', 1],
      ['c01', 2],
    ]);
    expect(view.rows.map((r) => r.key)).toEqual([...SYNTH_PRIORITIES, OTHERS_KEY]);
    expect(view.rows[0]!.values).toEqual([candidateSheet(data, 'c05')!.themes[0]!.percent, candidateSheet(data, 'c01')!.themes[0]!.percent]);
  });

  it('3 colonnes ; global null pour un insuffisant', () => {
    const few = syntheticReady('short', (i) => (i < 3 ? 1 : 'unanswered'));
    const view = comparisonView(few, ['c00', 'c01', 'c02']);
    expect(view.columns.map((c) => c.slot)).toEqual([1, 2, 3]);
    expect(view.columns.every((c) => c.global === null)).toBe(true);
  });
});

describe('radar (011)', () => {
  it('mode court : sujets clés puis « autres », valeurs de la fiche inchangées', () => {
    const data = syntheticReady('short', (i) => ((i % 5) - 2) as -2 | -1 | 0 | 1 | 2);
    const view = radarView(data, ['c05', 'c01'])!;
    expect(view.axes.map((a) => a.key)).toEqual([...SYNTH_PRIORITIES, OTHERS_KEY]);
    expect(view.series.map((s) => [s.slot, s.name])).toEqual([
      [1, 'c05'],
      [2, 'c01'],
    ]);
    expect(view.series[0]!.values).toEqual(candidateSheet(data, 'c05')!.themes.map((t) => t.percent));
  });

  it('mode complet : tous les thèmes en ordre canonique, chaque valeur sur son axe', () => {
    const data = syntheticReady('full', (i) => ((i % 5) - 2) as -2 | -1 | 0 | 1 | 2);
    const view = radarView(data, ['c05'])!;
    expect(view.axes.map((a) => a.key)).toEqual(data.bank.themes.map((t) => t.id));
    expect(view.axes.filter((a) => a.priority).map((a) => a.key)).toEqual(SYNTH_PRIORITIES);
    const byKey = new Map(candidateSheet(data, 'c05')!.themes.map((t) => [t.key, t.percent]));
    expect(view.series[0]!.values).toEqual(view.axes.map((a) => byKey.get(a.key)));
  });

  it('moins de 3 axes calculables ou aucun candidat ⇒ pas de radar (FR-020)', () => {
    expect(radarView(syntheticReady('full', (i) => (i < 2 ? 1 : 'unanswered')), ['c05'])).toBeNull();
    expect(radarView(syntheticReady('short', () => 1), [])).toBeNull();
  });

  describe('emplacements explicites (015, T006)', () => {
    const data = syntheticReady('short', () => 1);
    const slotsOf = (view: ReturnType<typeof radarView>) => view!.series.map((s) => [s.slot, s.name]);

    it('sans `slots` : emplacements dans l’ordre des ids connus', () => {
      expect(slotsOf(radarView(data, ['c05', 'inconnu', 'c01']))).toEqual([[1, 'c05'], [2, 'c01']]);
    });

    it('avec `slots` : chaque série garde le sien et ses valeurs, triées par emplacement', () => {
      const view = radarView(data, ['c05', 'c01', 'c03'], [4, 1, 3])!;
      expect(slotsOf(view)).toEqual([[1, 'c01'], [3, 'c03'], [4, 'c05']]);
      for (const s of view.series) expect(s.values).toEqual(radarView(data, [s.name])!.series[0]!.values);
      expect(view.axes).toEqual(radarView(data, ['c05'])!.axes);
    });

    it('un id écarté ne décale pas les emplacements des autres', () => {
      expect(slotsOf(radarView(data, ['c05', 'inconnu', 'c01'], [3, 1, 2]))).toEqual([[2, 'c01'], [3, 'c05']]);
    });
  });
});

describe('détail par question de la comparaison', () => {
  const data = syntheticReady('short', () => 1);

  it('mêmes questions que la fiche, une fois chacune, une cellule par candidat dans l’ordre d’ajout', () => {
    const detail = comparisonDetail(data, ['c05', 'c01']);
    const sheet = candidateSheet(data, 'c01')!;
    const ids = detail.flatMap((g) => g.questions.map((q) => q.questionId));
    expect(ids).toEqual(sheet.groups.flatMap((g) => g.questions.map((q) => q.questionId)));
    expect(new Set(ids).size).toBe(ids.length);
    const first = detail[0]!.questions[0]!;
    expect(first.cells.map((c) => [c.candidateId, c.slot])).toEqual([['c05', 1], ['c01', 2]]);
    expect(first.cells[1]!.position).toBe(sheet.groups[0]!.questions[0]!.position);
  });
});

/** Dernière version publiée, lue sur le disque : aucun nombre propre à une version n'est écrit ici. */
function latestReady(mode: Mode): ReadyData {
  const read = (file: string) => JSON.parse(readFileSync(path.join(process.cwd(), 'public/data', file), 'utf8')) as unknown;
  const { current } = read('versions.json') as { current: number };
  const bank = bankFromDataset(read(`versions/${current}/main.json`) as MainDataset);
  const priorities = bank.themes.filter((_, i) => i % 5 === 1).map((t) => t.id);
  const selection = selectQuestions(bank, mode, priorities);
  const answers = Array.from({ length: selectionSize(selection) }, (_, i) => (i % 11 === 7 ? 'skipped' : (([2, -1, 1, -2, 0] as const)[i % 5]!)));
  return readyFrom(bank, selection, { bankVersion: bank.version, mode, priorities, answers });
}

const varied = (i: number) => ([-2, -1, 0, 1, 2] as const)[(i * 3) % 5]!;
const RESULTS: [string, ReadyData][] = [
  ['banque fictive, mode court', syntheticReady('short', varied)],
  ['banque fictive, mode complet', syntheticReady('full', varied)],
  ['dernière version, mode court', latestReady('short')],
  ['dernière version, mode complet', latestReady('full')],
];

describe.each(RESULTS)('résumé et fiche par sujet (017) : %s', (_name, data) => {
  const scores: readonly CandidateScore[] = [...data.board.ranked, ...data.board.insufficient];
  const view = resultsView(data);
  const summaries = [...view.ranking, ...view.insufficient].map((r) => ({ id: r.candidateId, summary: r.summary }));
  const priority = new Set(data.state.priorities.map((id) => data.bank.themeIndexById.get(id)!));

  it('résumé du cœur pour chaque candidat, classé ou non', () => {
    expect(summaries).toHaveLength(scores.length);
    for (const { id, summary } of summaries) {
      const core = candidateSummary(subjectScores(data.bank, priority, scores.find((s) => s.candidate.id === id)!.questions));
      expect(summary === null).toBe(core.empty);
      if (!summary) continue;
      for (const list of ['priorities', 'most', 'least'] as const) {
        expect(summary[list].map((r) => [r.subjectId, r.percent, r.count])).toEqual(core[list].map((s) => [s.themeId, s.score?.percent ?? null, s.count]));
      }
      expect(summary.flat).toEqual(core.flat);
    }
  });

  it('mêmes pourcentages et nombres de questions que la fiche ; chaque sujet ouvrable a son groupe (SC-001)', () => {
    for (const { id, summary } of summaries) {
      if (!summary) continue;
      const sheet = candidateSheet(data, id)!;
      const rows = new Map([...sheet.themes, ...sheet.others].map((r) => [r.key, r]));
      for (const row of [...summary.priorities, ...summary.most, ...summary.least] as SummaryRow[]) {
        const line = rows.get(row.subjectId)!;
        expect([row.label, row.percent, row.count]).toEqual([line.label, line.percent, line.known]);
        expect(sheet.groups.some((g) => g.key === row.subjectId)).toBe(row.hasQuestions);
      }
    }
  });

  it('groupes par sujet, sujets clés d’abord ; chaque question une fois, signalée dans ses autres sujets', () => {
    const answered = scores[0]!.questions.filter((q) => typeof q.answer === 'number').map((q) => data.bank.questionById.get(q.questionId)!);
    const themeId = (i: number) => data.bank.themes[i]!.id;
    const order = [...data.bank.themes.filter((t) => priority.has(t.index)), ...data.bank.themes.filter((t) => !priority.has(t.index))].map((t) => t.id);
    for (const score of scores) {
      const { groups } = candidateSheet(data, score.candidate.id)!;
      expect(groups.map((g) => g.key)).toEqual(order.filter((id) => answered.some((q) => q.themeIndices.some((t) => themeId(t) === id))));
      const written = groups.flatMap((g) => g.questions.map((q) => q.questionId));
      expect([...written].sort()).toEqual(answered.map((q) => q.id).sort());
      for (const g of groups) {
        expect(g.priority).toBe(data.state.priorities.includes(g.key));
        expect(g.questions.map((q) => q.questionId)).toEqual(answered.filter((q) => themeId(q.themeIndices[0]!) === g.key).map((q) => q.id));
        expect(g.alsoCounts).toEqual(answered.filter((q) => q.themeIndices.slice(1).some((t) => themeId(t) === g.key)).map((q) => ({ questionId: q.id, text: q.text })));
      }
    }
  });

  it('comparaison : aucun groupe vide, lignes et radar inchangés', () => {
    const ids = scores.slice(0, 2).map((s) => s.candidate.id);
    const detail = comparisonDetail(data, ids);
    expect(detail.length).toBeGreaterThan(0);
    expect(detail.every((g) => g.questions.length > 0)).toBe(true);
    const keys = orderedThemeKeys(data);
    expect(comparisonView(data, ids).rows.map((r) => r.key)).toEqual(keys);
    expect(candidateSheet(data, ids[0]!)!.themes.map((t) => t.key)).toEqual(keys);
    expect(radarView(data, ids)!.axes).toHaveLength(keys.length);
  });

  it('sujets regroupés par « Autres sujets » : en mode court seulement', () => {
    const { others } = candidateSheet(data, scores[0]!.candidate.id)!;
    const expected = data.state.mode === 'short' ? data.bank.themes.filter((t) => !priority.has(t.index)).map((t) => t.id) : [];
    expect(others.map((r) => r.key)).toEqual(expected);
  });
});

describe.each(RESULTS)('ce qui sépare deux candidats (017) : %s', (_name, data) => {
  const { ranked } = data.board;
  const priority = new Set(data.state.priorities.map((id) => data.bank.themeIndexById.get(id)!));

  it('paire de départ : les deux premiers ; choix : les classés, dans l’ordre du classement', () => {
    const view = differencesView(data)!;
    expect(view.pair).toEqual([ranked[0]!.candidate.id, ranked[1]!.candidate.id]);
    expect(view.options).toEqual(ranked.map((s) => ({ id: s.candidate.id, name: s.candidate.name })));
  });

  it('questions, réponse, positions et preuves du cœur pour toute paire, sans mention d’accord', () => {
    for (const [a, b] of [[ranked[0]!, ranked[1]!], [ranked[1]!, ranked[0]!], [ranked.at(-1)!, ranked[0]!]] as const) {
      const core = positionGaps(data.bank, priority, a, b);
      const view = differencesView(data, [a.candidate.id, b.candidate.id])!;
      expect(view.pair).toEqual([a.candidate.id, b.candidate.id]);
      expect(view.state).toBe(core.gaps.length > 0 ? 'gaps' : core.shared > 0 ? 'same' : 'nothing-shared');
      expect(view.questions.map((q) => [q.questionId, q.answer, q.cells.map((c) => c.position)])).toEqual(core.gaps.map((g) => [g.questionId, g.answer, [...g.positions]]));
      for (const q of view.questions) {
        expect(q.text).toBe(data.bank.questionById.get(q.questionId)!.text);
        expect(q.cells.map((c) => [c.candidateId, c.name, c.slot])).toEqual([[a.candidate.id, a.candidate.name, 1], [b.candidate.id, b.candidate.name, 2]]);
        for (const cell of q.cells) {
          const row = candidateSheet(data, cell.candidateId)!.groups.flatMap((g) => g.questions).find((r) => r.questionId === q.questionId)!;
          expect(cell.evidence).toBe(row.evidence);
          expect(cell).not.toHaveProperty('agreement');
        }
      }
    }
  });
});

describe('ce qui sépare deux candidats (017) : cas limites', () => {
  const base = syntheticReady('short', varied);
  const [a, b] = [base.board.ranked[0]!, base.board.ranked[1]!];

  it('ex æquo : les deux premiers dans l’ordre du classement ; positions identiques ⇒ `same`', () => {
    const view = differencesView({ ...base, board: fakeBoard(base.board, [70, 70, 70]) })!;
    expect(view).toMatchObject({ pair: ['k00', 'k01'], state: 'same', questions: [] });
  });

  it('moins de deux classés ⇒ `null`', () => {
    for (const percents of [[], [70]]) expect(differencesView({ ...base, board: fakeBoard(base.board, percents) })).toBeNull();
  });

  it('non classés absents du choix ; paire invalide ⇒ les deux premiers', () => {
    const board = { ...base.board, ranked: [a, b], insufficient: [{ ...base.board.ranked[2]!, status: 'insufficient-data' as const, rank: null }] };
    const unranked = board.insufficient[0]!.candidate.id;
    const start = [a.candidate.id, b.candidate.id];
    expect(differencesView({ ...base, board })!.options.map((o) => o.id)).toEqual(start);
    for (const pair of [[a.candidate.id, unranked], ['inconnu', b.candidate.id], [a.candidate.id, a.candidate.id]] as const) expect(differencesView({ ...base, board }, pair)!.pair).toEqual(start);
  });

  it('jamais les deux positions connues ⇒ `nothing-shared`', () => {
    const hide = (score: CandidateScore, parity: number): CandidateScore => ({
      ...score,
      questions: score.questions.map((q, i) => (i % 2 === parity ? { questionId: q.questionId, answer: q.answer, candidatePosition: null } : q)) as CandidateScore['questions'],
    });
    expect(differencesView({ ...base, board: { ...base.board, ranked: [hide(a, 0), hide(b, 1)] } })).toMatchObject({ state: 'nothing-shared', questions: [] });
  });
});

it('un groupe reste présent quand toutes ses questions sont écrites sous un autre sujet (017)', () => {
  const base = syntheticReady('full', () => 'unanswered');
  const all = base.board.insufficient[0]!.questions;
  const target = all.findIndex((q) => base.bank.questionById.get(q.questionId)!.themeIndices.length === 2);
  const data = syntheticReady('full', (i) => (i === target ? 1 : 'unanswered'));
  const question = data.bank.questionById.get(all[target]!.questionId)!;
  const [first, second] = question.themeIndices.map((i) => data.bank.themes[i]!.id);
  const { groups } = candidateSheet(data, 'c00')!;
  const byKey = new Map(groups.map((g) => [g.key, g]));
  expect([...byKey.keys()].sort()).toEqual([first!, second!].sort());
  expect(byKey.get(second!)).toMatchObject({ questions: [], alsoCounts: [{ questionId: question.id, text: question.text }] });
  expect(comparisonDetail(data, ['c00', 'c01']).map((g) => g.key)).toEqual([first]);
});

describe('ancienne version', () => {
  it('withdrawn d’après prior.withdrawnIds, compte dans prior', () => {
    const base = syntheticReady('short', () => 1);
    const data = { ...base, prior: { publishedAt: '2026-11-08', withdrawnIds: ['c21'] } };
    const view = resultsView(data);
    const all = [...view.ranking, ...view.insufficient];
    expect(all.filter((r) => r.withdrawn).map((r) => r.candidateId)).toEqual(['c21']);
    expect(view.prior).toEqual({ publishedAt: '2026-11-08', withdrawnCount: 1 });
    expect(candidateSheet(data, 'c21')!.withdrawn).toBe(true);
  });
});

describe('exemplarityView (011 T060)', () => {
  it('`null` sans bloc ; radar, classement et compte de questions inchangés avec bloc', () => {
    expect(exemplarityView(syntheticReady('short', () => 1))).toBeNull();
    const dataset4 = syntheticDatasetRules45(4, { perTheme: 7, candidates: 6 });
    for (const mode of ['short', 'full'] as const) {
      const without = exemplarityReady(mode, () => 1, dataset4);
      const withBlock = exemplarityReady(mode, () => 2);
      expect(resultsView(withBlock)).toEqual(resultsView(without));
      const ids = resultsView(withBlock).ranking.map((r) => r.candidateId);
      expect(radarView(withBlock, ids)).toEqual(radarView(without, ids));
      expect(radarView(withBlock, ids)!.axes.map((a) => a.key)).not.toContain('exemplarite');
      expect(candidateSheet(withBlock, ids[0]!)).toEqual(candidateSheet(without, ids[0]!));
    }
  });

  it('éléments prêts à afficher : dates JJ/MM/AAAA, liens des sources, force ; ordre alphabétique', () => {
    const view = exemplarityView(exemplarityReady('short', () => 2))!;
    expect(view.candidates.map((c) => c.name)).toEqual([...view.candidates.map((c) => c.name)].sort());
    const [first, second, third] = view.candidates;
    expect(first!.elements[0]).toMatchObject({ category: 'condamnation_definitive', stage: 'condamnation_definitive', strength: 'forte', date: '14/05/2026', verifiedAt: '12/01/2027', sources: [{ title: 'Communiqué fictif', url: 'https://exemple.fr/communique-fictif', date: '14/05/2026', nature: 'communique_officiel' }] });
    expect(first!.elements[1]).toMatchObject({ stage: null, strength: 'faible', support: { quote: 'Citation fictive.', date: '14/05/2026', source: { url: 'https://exemple.fr/communique-fictif' }, supported: { name: 'Personne fictive' } } });
    expect(second!.elements).toHaveLength(1);
    expect(third).toMatchObject({ checkedAt: '12/01/2027', elements: [], matches: [[], [], [], []] });
    expect(view.requirements.map((r) => r.intensity)).toEqual([2, 2, 2, 2]);
    expect(first!.matches[0]).toEqual(['c00-exe-001']);
    expect(view).toMatchObject({ blockUnanswered: false, currentFacts: false });
    expect(['2026-05-14', '2026-05', '2026'].map(shortDate)).toEqual(['14/05/2026', '05/2026', '2026']);
  });

  it('ancien lien : faits de la version courante, jamais ceux de sa version ; réponses reprises par question', () => {
    const old = exemplarityReady('short', () => 2);
    const next = syntheticDatasetRules45(5, { perTheme: 7, candidates: 5, version: 2, exemplarityQuestions: 8 });
    next.exemplarity!.elements['c00'] = []; // procédure ou condamnation retirée depuis
    const view = exemplarityView({ ...old, currentBank: questionnaireBankFrom(next) })!;
    expect(view.currentFacts).toBe(true);
    expect(view.candidates.map((c) => c.candidateId)).toEqual(['c00', 'c01', 'c02', 'c03', 'c04']);
    expect(view.candidates[0]!.elements).toEqual([]);
    expect(view.requirements).toHaveLength(4);
    // Lien d'avant les règles 5 : faits seuls. Version courante sans bloc : aucune rubrique.
    const before = exemplarityReady('short', () => 1, syntheticDatasetRules45(4, { perTheme: 7, candidates: 6 }));
    expect(exemplarityView({ ...before, currentBank: questionnaireBankFrom(next) })).toMatchObject({ blockUnanswered: true, requirements: [], currentFacts: true });
    expect(exemplarityView({ ...old, currentBank: before.currentBank })).toBeNull();
  });
});
