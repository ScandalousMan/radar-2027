// @vitest-environment node
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Answer, ResultState } from '@/core';
import { selectionSize, selectQuestions } from '@/core';
import { readyFrom, SYNTH_PRIORITIES, syntheticQuestionnaireBank, syntheticReady } from './fixtures';
import { placeView } from './place';
import { MAX_COMPARED, type SeriesSlot } from './types';
import { candidateSheet, radarView } from './view-model';

const cycle = (i: number) => ((i % 5) - 2) as Answer;

describe('placeView', () => {
  const data = syntheticReady('full', cycle);
  const view = placeView(data)!;

  it('axes dans l’ordre du radar, sujets clés marqués', () => {
    expect(view.axes).toEqual(radarView(data, ['c05'])!.axes);
    expect(view.axes.filter((a) => a.priority).map((a) => a.key)).toEqual(SYNTH_PRIORITIES);
  });

  it('classés par rang, puis non classés sans rang ni score', () => {
    expect(view.candidates.map((c) => [c.candidateId, c.rank, c.percent])).toEqual([
      ...data.board.ranked.map((s) => [s.candidate.id, s.rank, s.global!.percent]),
      ...data.board.insufficient.map((s) => [s.candidate.id, null, null]),
    ]);
  });

  it('point le plus haut : classés seulement, tous les ex æquo au pourcentage affiché', () => {
    const [first, second, ...rest] = data.board.ranked;
    const at = (score: NonNullable<typeof first>, percent: number | null) => ({
      ...score,
      themes: score.themes.map((t, i) => (i === 0 ? { ...t, score: percent === null ? null : { ...score.global!, percent } } : t)),
    });
    const board = {
      ...data.board,
      ranked: [at(first!, 70), at(second!, 70), ...rest.map((s) => at(s, 40))],
      insufficient: [{ ...at(first!, 90), candidate: { ...first!.candidate, id: 'hors' }, status: 'insufficient-data' as const, rank: null }],
    };
    const key = first!.themes[0]!;
    const axis = view.axes.findIndex((a) => key.kind === 'theme' && a.key === key.themeId);
    const best = (b: typeof board) => placeView({ ...data, board: b })!.bestByAxis[axis];
    expect(best(board)).toEqual([first!.candidate.id, second!.candidate.id]);
    expect(best({ ...board, ranked: board.ranked.map((s) => at(s, null)) })).toEqual([]);
  });

  it('candidat retiré depuis : mention gardée', () => {
    const id = data.board.ranked[0]!.candidate.id;
    const old = placeView({ ...data, prior: { publishedAt: '2026-11-08', withdrawnIds: [id] } })!;
    expect(old.candidates.filter((c) => c.withdrawn).map((c) => c.candidateId)).toEqual([id]);
  });

  it('null en mode court, sans classé, ou sous trois axes calculables', () => {
    expect(placeView(syntheticReady('short', cycle))).toBeNull();
    expect(placeView({ ...data, board: { ...data.board, ranked: [] } })).toBeNull();
    const two = data.board.ranked.map((s) => ({ ...s, themes: s.themes.map((t, i) => (i < 2 ? t : { ...t, score: null })) }));
    expect(placeView({ ...data, board: { ...data.board, ranked: two } })).toBeNull();
  });

  it('SC-001 : sur 1 000 résultats, accord = radar = fiche pour chaque candidat', () => {
    const { bank } = syntheticQuestionnaireBank();
    const ids = bank.themes.map((t) => t.id);
    // Les sélections, coûteuses, sont partagées ; les réponses changent à chaque tirage.
    const selections = [3, 4, 5].map((n) => {
      const priorities = ids.filter((_, i) => i % 3 === 0).slice(0, n);
      return { priorities, selection: selectQuestions(bank, 'full', priorities) };
    });
    let checked = 0;
    fc.assert(
      fc.property(
        fc.constantFrom(...selections).chain(({ priorities, selection }) =>
          fc.record({
            selection: fc.constant(selection),
            priorities: fc.constant(priorities),
            answers: fc.array(fc.constantFrom<Answer>(-2, -1, 0, 1, 2, 'skipped'), { minLength: selectionSize(selection), maxLength: selectionSize(selection) }),
            from: fc.nat(21),
          }),
        ),
        ({ selection, priorities, answers, from }) => {
          const state: ResultState = { bankVersion: bank.version, mode: 'full', priorities, answers };
          const ready = readyFrom(bank, selection, state);
          const place = placeView(ready);
          if (!place) return;
          checked += 1;
          for (const c of place.candidates) {
            const byKey = new Map(candidateSheet(ready, c.candidateId)!.themes.map((t) => [t.key, t.percent]));
            expect(c.agreements).toEqual(place.axes.map((a) => byKey.get(a.key)));
          }
          // Quatre candidats quelconques, emplacements inversés : le radar trace les mêmes valeurs.
          const shown = place.candidates.slice(from % place.candidates.length).slice(0, MAX_COMPARED);
          const radar = radarView(ready, shown.map((c) => c.candidateId), shown.map((_, i) => (shown.length - i) as SeriesSlot));
          if (radar) expect(radar.series.map((s) => s.values)).toEqual(shown.map((c) => c.agreements).reverse());
        },
      ),
      { numRuns: 1000, seed: 2027 },
    );
    expect(checked).toBe(1000);
  }, 60_000);
});
