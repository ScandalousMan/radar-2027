// @vitest-environment node
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { candidatePositions, gapCauseOf, respondentPositions, sideOf, type Answer } from '@/core';
import { readyArbitrary } from './arbitrary';
import { SYNTH_PRIORITIES, syntheticReady } from './fixtures';
import { crossView, placeSheet, placeView } from './place';
import { poleTermsOf } from './pole-terms';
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
    let checked = 0;
    fc.assert(
      fc.property(
        readyArbitrary(),
        fc.nat(21),
        (ready, from) => {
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

describe('positions de placeView', () => {
  const data = syntheticReady('full', cycle);
  const view = placeView(data)!;

  it('sujets dans l’ordre des axes, avec leurs termes', () => {
    expect(view.subjects.map(({ key, label, priority }) => ({ key, label, priority }))).toEqual(view.axes);
    expect(view.subjects.map((s) => s.terms)).toEqual(data.bank.themes.map(poleTermsOf));
  });

  it('positions, côtés et causes d’écart du cœur, tels quels', () => {
    const scores = [...data.board.ranked, ...data.board.insufficient];
    const respondent = respondentPositions(data.bank, scores[0]!.questions);
    expect(view.subjects.map((s) => s.respondent?.value ?? null)).toEqual(respondent.map((p) => p.value));
    let causes = 0;
    scores.forEach((score, i) => {
      const own = candidatePositions(data.bank, score.questions);
      const candidate = view.candidates[i]!;
      expect(candidate.positions.map((p) => p?.value ?? null)).toEqual(own.map((p) => p.value));
      for (const p of candidate.positions) {
        if (!p) continue;
        expect(p.at).toBeCloseTo(Number(p.value.num) / Number(p.value.den), 12);
        expect(p.side).toEqual(sideOf(p.value));
      }
      const byTheme = new Map(score.themes.flatMap((t) => (t.kind === 'theme' ? [[t.themeId, t.score] as const] : [])));
      expect(candidate.gapCauses).toEqual(own.map((p, t) => gapCauseOf(respondent[t]!, p, byTheme.get(data.bank.themes[t]!.id) ?? null)));
      causes += candidate.gapCauses.filter((c) => c !== null).length;
    });
    expect(causes).toBeGreaterThan(0);
  });

  it('sujet sans assez de réponses : bloqué, position inconnue', () => {
    // Banque fictive : les questions du premier thème sont passées.
    const base = syntheticReady('full', cycle);
    const first = base.bank.themes[0]!.id;
    const answers = base.state.answers.map((a, i) => (base.board.ranked[0]!.questions[i]!.questionId.startsWith(first) ? 'skipped' : a));
    const questions = base.board.ranked[0]!.questions.map((q, i) => ({ ...q, answer: answers[i]! }));
    const partial = placeView({ ...base, board: { ...base.board, ranked: base.board.ranked.map((s) => ({ ...s, questions })) } })!;
    expect(partial.subjects.filter((s) => s.blocked).map((s) => s.key)).toEqual([first]);
    expect(partial.subjects[0]).toMatchObject({ blocked: 'respondent-unknown', respondent: null });
    expect(() => crossView(partial, [first])).toThrow(RangeError);
  });
});

describe('crossView', () => {
  const view = placeView(syntheticReady('full', cycle))!;
  const keys = view.subjects.map((s) => s.key);
  const positionAt = (id: string, key: string) => view.candidates.find((c) => c.candidateId === id)!.positions[keys.indexOf(key)]!;

  it.each([1, 2, 3])('%i sujet(s) : coordonnées, inconnus et plus proches', (n) => {
    for (let start = 0; start + n <= keys.length; start++) {
      const subjects = keys.slice(start, start + n).reverse();
      const cross = crossView(view, subjects);
      expect(cross.subjects).toEqual(subjects);
      expect(cross.respondent).toEqual(subjects.map((k) => view.subjects[keys.indexOf(k)]!.respondent!.at));
      for (const c of cross.placed) expect(c.at).toEqual(subjects.map((k) => positionAt(c.candidateId, k)!.at));
      for (const id of cross.unknown) expect(subjects.some((k) => positionAt(id, k) === null)).toBe(true);
      const expected = view.candidates.filter((c) => n > 1 || c.rank !== null).map((c) => c.candidateId);
      expect([...cross.placed.map((c) => c.candidateId), ...cross.unknown].sort()).toEqual([...expected].sort());
      const distance = (at: readonly number[]) => Math.hypot(...at.map((x, i) => x - cross.respondent[i]!));
      const best = Math.min(...cross.placed.map((c) => distance(c.at)));
      expect(cross.closest).toEqual(cross.placed.filter((c) => distance(c.at) - best < 1e-9).map((c) => c.candidateId));
    }
  });

  it('non classé : absent à un sujet, placé à deux', () => {
    const [known, ...others] = view.candidates.filter((c) => c.positions[0] && c.positions[1]);
    const patched = { ...view, candidates: [...others, { ...known!, rank: null, percent: null }] };
    const one = crossView(patched, [keys[0]!]);
    expect([...one.placed.map((c) => c.candidateId), ...one.unknown]).not.toContain(known!.candidateId);
    expect(crossView(patched, keys.slice(0, 2)).placed.map((c) => c.candidateId)).toContain(known!.candidateId);
  });

  it('aucun candidat placé : ni point ni plus proche', () => {
    const empty = { ...view, candidates: view.candidates.map((c) => ({ ...c, positions: c.positions.map(() => null) })) };
    expect(crossView(empty, keys.slice(0, 2))).toMatchObject({ placed: [], closest: [] });
  });
});

describe('placeSheet', () => {
  const data = syntheticReady('full', cycle);
  const view = placeView(data)!;
  const keys = view.subjects.map((s) => s.key);
  const first = view.candidates[0]!;

  it('sans sujet choisi : le sujet du point, puis les sujets clés, sans doublon', () => {
    const rows = (axisKey: string | null) => placeSheet(view, first.candidateId, [], axisKey).rows.map((r) => r.key);
    const other = keys.find((k) => !SYNTH_PRIORITIES.includes(k))!;
    expect(rows(other)).toEqual([other, ...SYNTH_PRIORITIES]);
    expect(rows('t07')).toEqual(['t07', 't01', 't04', 't10']);
    expect(rows(null)).toEqual(SYNTH_PRIORITIES);
  });

  it('sujets choisis : eux seuls, dans l’ordre d’ajout', () => {
    expect(placeSheet(view, first.candidateId, ['t10', 't02'], 't05').rows.map((r) => r.key)).toEqual(['t10', 't02']);
  });

  it('valeurs de `PlaceView`, telles quelles, pour chaque candidat et chaque sujet', () => {
    for (const c of view.candidates) {
      for (const [i, s] of view.subjects.entries()) {
        const sheet = placeSheet(view, c.candidateId, [s.key], null);
        expect(sheet).toMatchObject({ candidateId: c.candidateId, name: c.name, withdrawn: c.withdrawn, rank: c.rank, percent: c.percent });
        expect(sheet.rows).toEqual([{ ...view.axes[i], terms: s.terms, respondent: s.respondent, candidate: c.positions[i], agreement: c.agreements[i], gapCause: c.gapCauses[i] }]);
      }
    }
  });

  it.each(['opposed-answers', 'secondary-questions', 'unknown-positions', null] as const)('cause d’écart reprise : %s', (cause) => {
    const candidate = { ...first, gapCauses: first.gapCauses.map(() => cause) };
    expect(placeSheet({ ...view, candidates: [candidate] }, first.candidateId, ['t01'], null).rows[0]!.gapCause).toBe(cause);
  });

  it('non classé ; position inconnue avec un accord connu', () => {
    const candidate = { ...first, rank: null, percent: null, positions: first.positions.map(() => null), agreements: first.agreements.map(() => 40) };
    const sheet = placeSheet({ ...view, candidates: [candidate] }, first.candidateId, ['t01'], null);
    expect(sheet).toMatchObject({ rank: null, percent: null });
    expect(sheet.rows[0]).toMatchObject({ candidate: null, agreement: 40 });
  });

  it('candidat ou sujet inconnu : refusé', () => {
    expect(() => placeSheet(view, 'absent', [], null)).toThrow(RangeError);
    expect(() => placeSheet(view, first.candidateId, ['absent'], null)).toThrow(RangeError);
  });
});
