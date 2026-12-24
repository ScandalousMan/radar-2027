// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EXAMPLE_A, EXAMPLE_B, type ScoreExample } from '@/core';
import { syntheticDatasetRules45 } from '@/core/bank/fixtures';
import { questionnaireBankFrom } from '@/lib/questionnaire/bank-view';
import { exemplarityReady, fakeBoard, readyFrom, SYNTH_PRIORITIES, syntheticReady } from './fixtures';
import { OTHERS_KEY } from './types';
import { candidateSheet, comparisonDetail, comparisonView, exemplarityView, orderedThemeKeys, radarView, resultsView, shortDate } from './view-model';

const fromExample = (ex: ScoreExample) => readyFrom(ex.bank, ex.selection, ex.state);

describe('resultsView — exemples chiffrés de la 003 (SC-001)', () => {
  it.each([EXAMPLE_A, EXAMPLE_B])('$title : rang, pourcentage tronqué et bande du cœur', (ex) => {
    const view = resultsView(fromExample(ex));
    expect(view.ranking).toEqual([{ candidateId: 'cand', name: 'cand', rank: 1, tied: false, percent: ex.expected.global.percent, band: ex.expected.band, withdrawn: false }]);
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

  it('unknown = answered − known, aucun classé', () => {
    const view = resultsView(data);
    expect(view.noneRanked).toBe(true);
    expect(view.insufficient.length).toBe(22);
    for (const row of view.insufficient) {
      const score = data.board.insufficient.find((s) => s.candidate.id === row.candidateId)!;
      expect(row.answered).toBe(3);
      expect(row.unknown).toBe(3 - (score.coverage?.known ?? 0));
    }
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
