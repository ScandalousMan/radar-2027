// @vitest-environment node
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { initialPlaceSelection, placeSelectionReducer, refusalOf } from './place-selection';
import type { PlaceAction, PlaceSelection, PlaceView } from './types';

/** `ranked` classés (`c1`, `c2`, …), puis `unranked` non classés (`n1`, …). */
const viewOf = (ranked: number, unranked = 0): PlaceView => ({
  axes: [],
  subjects: [],
  bestByAxis: [],
  candidates: [
    ...Array.from({ length: ranked }, (_, i) => ({ candidateId: `c${i + 1}`, name: `C${i + 1}`, withdrawn: false, rank: i + 1, percent: 90 - i, agreements: [], positions: [], gapCauses: [] })),
    ...Array.from({ length: unranked }, (_, i) => ({ candidateId: `n${i + 1}`, name: `N${i + 1}`, withdrawn: false, rank: null, percent: null, agreements: [], positions: [], gapCauses: [] })),
  ],
});

const candidate = (candidateId: string): PlaceAction => ({ type: 'toggleCandidate', candidateId });
const subject = (key: string): PlaceAction => ({ type: 'toggleSubject', subject: key });
const run = (state: PlaceSelection, ...actions: PlaceAction[]) => actions.reduce((s, a) => placeSelectionReducer(s, a, []), state);

const initial = initialPlaceSelection(viewOf(6, 2));

describe('initialPlaceSelection', () => {
  it('colonne, trois premiers aux emplacements 1 à 3, aucun sujet', () => {
    expect(initial).toEqual({
      overview: 'column',
      shown: [
        { candidateId: 'c1', slot: 1 },
        { candidateId: 'c2', slot: 2 },
        { candidateId: 'c3', slot: 3 },
      ],
      subjects: [],
    });
  });

  it.each([1, 2])('%i classé(s) seulement : aucun non classé ne complète', (ranked) => {
    const { shown } = initialPlaceSelection(viewOf(ranked, 3));
    expect(shown.map((s) => s.candidateId)).toEqual(['c1', 'c2'].slice(0, ranked));
  });
});

describe('toggleCandidate', () => {
  it('ajoute au plus petit emplacement libre, en fin de liste', () => {
    expect(run(initial, candidate('c1'), candidate('c5')).shown).toEqual([
      { candidateId: 'c2', slot: 2 },
      { candidateId: 'c3', slot: 3 },
      { candidateId: 'c5', slot: 1 },
    ]);
    expect(run(initial, candidate('c4')).shown.at(-1)).toEqual({ candidateId: 'c4', slot: 4 });
  });

  it('retire sans déplacer les autres', () => {
    expect(run(initial, candidate('c2')).shown).toEqual([
      { candidateId: 'c1', slot: 1 },
      { candidateId: 'c3', slot: 3 },
    ]);
  });

  it('refuse un cinquième candidat', () => {
    const full = run(initial, candidate('c4'));
    expect(refusalOf(full, candidate('c5'), [])).toBe('limit');
    expect(placeSelectionReducer(full, candidate('c5'), [])).toBe(full);
    expect(refusalOf(full, candidate('c4'), [])).toBeNull();
  });

  it('refuse de retirer le dernier', () => {
    const alone = initialPlaceSelection(viewOf(1));
    expect(refusalOf(alone, candidate('c1'), [])).toBe('last');
    expect(placeSelectionReducer(alone, candidate('c1'), [])).toBe(alone);
  });
});

describe('toggleSubject', () => {
  const top = run(initial, { type: 'showOverview', overview: 'top' });

  it("ajoute dans l'ordre et repasse la vue d'ensemble en colonne", () => {
    const state = run(top, subject('sante'), subject('economie'));
    expect(state).toEqual({ ...top, overview: 'column', subjects: ['sante', 'economie'] });
  });

  it('retire un sujet ; après le dernier, la colonne revient', () => {
    const two = run(top, subject('sante'), subject('economie'));
    expect(run(two, subject('sante')).subjects).toEqual(['economie']);
    // Vue du dessus forcée : le retrait du dernier sujet doit la remplacer.
    expect(run({ ...two, overview: 'top' }, subject('sante'), subject('economie'))).toEqual(initial);
  });

  it('refuse un quatrième sujet, mais jamais un retrait', () => {
    const full = run(initial, subject('a'), subject('b'), subject('c'));
    expect(refusalOf(full, subject('d'), [])).toBe('subjects-full');
    expect(placeSelectionReducer(full, subject('d'), [])).toBe(full);
    expect(refusalOf(full, subject('a'), ['a'])).toBeNull();
    expect(placeSelectionReducer(full, subject('a'), ['a']).subjects).toEqual(['b', 'c']);
  });

  it('refuse un sujet bloqué, avant même la limite', () => {
    expect(refusalOf(initial, subject('a'), ['a'])).toBe('blocked');
    expect(placeSelectionReducer(initial, subject('a'), ['a'])).toBe(initial);
    expect(refusalOf(run(initial, subject('b'), subject('c'), subject('d')), subject('a'), ['a'])).toBe('blocked');
  });
});

describe('showOverview', () => {
  it.each(['column', 'top'] as const)('%s : vide les sujets, garde les candidats', (overview) => {
    const action: PlaceAction = { type: 'showOverview', overview };
    const crossed = run(initial, subject('a'), subject('b'));
    expect(refusalOf(crossed, action, ['a'])).toBeNull();
    expect(run(crossed, action)).toEqual({ overview, shown: initial.shown, subjects: [] });
  });
});

describe('propriétés', () => {
  const keys = ['t1', 't2', 't3', 't4', 't5'];
  const action: fc.Arbitrary<PlaceAction> = fc.oneof(
    fc.constantFrom('c1', 'c2', 'c3', 'c4', 'c5', 'c6').map(candidate),
    fc.constantFrom(...keys).map(subject),
    fc.constantFrom('column' as const, 'top' as const).map((overview): PlaceAction => ({ type: 'showOverview', overview })),
  );

  it('bornes, emplacements uniques et conservés, refus sans effet', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 6 }), fc.array(action, { maxLength: 40 }), fc.subarray(keys), (ranked, actions, blocked) => {
        let state = initialPlaceSelection(viewOf(ranked));
        for (const a of actions) {
          const next = placeSelectionReducer(state, a, blocked);
          expect(next === state).toBe(refusalOf(state, a, blocked) !== null);

          expect(next.shown.length).toBeGreaterThanOrEqual(1);
          expect(next.shown.length).toBeLessThanOrEqual(4);
          expect(new Set(next.shown.map((s) => s.candidateId)).size).toBe(next.shown.length);
          expect(new Set(next.shown.map((s) => s.slot)).size).toBe(next.shown.length);
          expect(next.shown.every((s) => [1, 2, 3, 4].includes(s.slot))).toBe(true);
          for (const { candidateId, slot } of next.shown) {
            const before = state.shown.find((s) => s.candidateId === candidateId);
            if (before) expect(slot).toBe(before.slot);
          }

          expect(next.subjects.length).toBeLessThanOrEqual(3);
          expect(new Set(next.subjects).size).toBe(next.subjects.length);
          expect(next.subjects.some((s) => blocked.includes(s))).toBe(false);
          state = next;
        }
      }),
    );
  });
});
