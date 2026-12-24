// @vitest-environment node
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { Answer } from '@/core';
import { readyArbitrary } from '@/lib/results/arbitrary';
import { syntheticReady } from '@/lib/results/fixtures';
import { crossView, placeView } from '@/lib/results/place';
import { initialPlaceSelection } from '@/lib/results/place-selection';
import type { PlaceView } from '@/lib/results/types';
import { pointAt } from '../RadarChart/geometry';
import { COLUMN_RADIUS, columnModel, crossModel, dashesOf, FIELD_OF_VIEW, fitDistance, insetsOf, LINE_BANDS, LINE_SCALE, placeLabels, sceneModel, type Label } from './layout';
import type { Vec3 } from './types';

const view = placeView(syntheticReady('full', (i) => ((i % 5) - 2) as Answer))!;
const ranked = view.candidates.filter((c) => c.rank !== null);
const { shown } = initialPlaceSelection(view);
const distance = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** Coordonnées inverses : accord et axe lus sur le point dessiné. */
const readBack = (at: Vec3, count: number) => {
  const turn = (Math.atan2(at.z, at.x) + Math.PI / 2) / (2 * Math.PI);
  return { agreement: (Math.hypot(at.x, at.z) / COLUMN_RADIUS) * 100, axis: Math.round((turn < -1e-9 ? turn + 1 : turn) * count) % count };
};

const patched = (agreements: readonly (number | null)[]): PlaceView => ({ ...view, candidates: view.candidates.map((c, i) => (i === 0 ? { ...c, agreements } : c)) });

describe('columnModel', () => {
  const model = columnModel(view, shown);

  it('un étage par classé, le premier en haut, à intervalles égaux', () => {
    const levels = ranked.map((c) => new Set(model.points.filter((p) => p.candidateId === c.candidateId).map((p) => p.at.y)));
    expect(levels.every((l) => l.size === 1)).toBe(true);
    const ys = levels.map((l) => [...l][0]!);
    const steps = ys.slice(1).map((y, i) => ys[i]! - y);
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(1e-9);
    expect(ys[0]).toBeCloseTo(-ys.at(-1)!);
    expect(ys[0]).toBeLessThan(model.height / 2);
  });

  it('non classés absents ; seuls les affichés ont un emplacement et un tracé', () => {
    expect(new Set(model.points.map((p) => p.candidateId))).toEqual(new Set(ranked.map((c) => c.candidateId)));
    for (const p of model.points) expect(p.slot).toBe(shown.find((s) => s.candidateId === p.candidateId)?.slot ?? null);
    expect(model.levels.map((l) => [l.candidateId, l.slot])).toEqual(shown.map((s) => [s.candidateId, s.slot]));
  });

  it('rayons dans l’ordre et à l’angle du radar', () => {
    expect(model.axes.map((a) => [a.key, a.priority])).toEqual(view.axes.map((a) => [a.key, a.priority]));
    model.axes.forEach((axis, i) => {
      const flat = pointAt(i, view.axes.length, 100, COLUMN_RADIUS, { x: 0, y: 0 });
      expect([axis.foot.x, axis.foot.z, axis.head.x, axis.head.z]).toEqual([flat.x, flat.y, flat.x, flat.y]);
      expect([axis.foot.y, axis.head.y]).toEqual([-model.height / 2, model.height / 2]);
    });
  });

  it('75 % d’accord : aux trois quarts du rayon ; sans accord, aucun point', () => {
    const { points } = columnModel(patched(view.axes.map((_, i) => (i === 1 ? 75 : null))), shown);
    const own = points.filter((p) => p.candidateId === ranked[0]!.candidateId);
    expect(own.map((p) => p.axisKey)).toEqual([view.axes[1]!.key]);
    expect(Math.hypot(own[0]!.at.x, own[0]!.at.z)).toBeCloseTo(0.75 * COLUMN_RADIUS);
  });

  it('point plus gros pour chaque accord le plus élevé, et lui seul', () => {
    for (const p of model.points) expect(p.best).toBe(view.bestByAxis[view.axes.findIndex((a) => a.key === p.axisKey)]!.includes(p.candidateId));
  });

  it('axe manquant enjambé par un pointillé fin, le reste en trait plein pour le premier', () => {
    const [level] = columnModel(patched(view.axes.map((_, i) => (i === 2 ? null : 50))), shown).levels;
    const thin = level!.dashes.filter((d) => d.thin);
    expect(thin.length).toBeGreaterThan(3);
    expect(level!.dashes.length - thin.length).toBe(view.axes.length - 2);
  });

  it('SC-001 : sur 1 000 résultats, les coordonnées inverses redonnent l’accord', () => {
    let checked = 0;
    fc.assert(
      fc.property(readyArbitrary(), (ready) => {
        const place = placeView(ready);
        if (!place) return;
        checked += 1;
        const agreements = new Map(place.candidates.filter((c) => c.rank !== null).map((c) => [c.candidateId, place.axes.map((): number | null => null)]));
        for (const p of columnModel(place, initialPlaceSelection(place).shown).points) {
          const { agreement, axis } = readBack(p.at, place.axes.length);
          // Au centre, l'angle est perdu : seul l'axe annoncé fait foi.
          if (agreement > 1e-6) expect(place.axes[axis]!.key).toBe(p.axisKey);
          expect(Math.abs(agreement - Math.round(agreement))).toBeLessThan(1e-9);
          agreements.get(p.candidateId)![place.axes.findIndex((a) => a.key === p.axisKey)] = Math.round(agreement);
        }
        for (const c of place.candidates) if (c.rank !== null) expect(agreements.get(c.candidateId)).toEqual(c.agreements);
      }),
      { numRuns: 1000, seed: 2027 },
    );
    expect(checked).toBe(1000);
  }, 60_000);
});

describe('dashesOf', () => {
  const from = { x: 0, y: 1, z: 0 };
  const to = { x: 3, y: 1, z: 4 };

  it('sans motif : le segment entier', () => {
    expect(dashesOf(from, to, undefined)).toEqual([{ from, to }]);
  });

  it.each(['8 4', '3 3', '10 3 2 3', '1 4'])('motif %s : traits disjoints, dans l’ordre, sans dépasser', (pattern) => {
    const dashes = dashesOf(from, to, pattern);
    expect(dashes[0]!.from).toEqual(from);
    let end = -1;
    for (const d of dashes) {
      expect(distance(from, d.from)).toBeGreaterThan(end);
      end = distance(from, d.to);
      expect(end).toBeLessThanOrEqual(5 + 1e-9);
    }
  });

  it('points confondus : rien à tracer', () => {
    expect(dashesOf(from, from, '8 4')).toEqual([]);
  });
});

describe('fitDistance', () => {
  const model = { kind: 'column' as const, radius: COLUMN_RADIUS, height: 9.6 };
  it.each([
    [640, 480],
    [288, 420],
    [1100, 480],
  ])('la colonne tient dans %s × %s, quelle que soit l’élévation', (width, height) => {
    const focal = height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    for (let el = -0.25; el <= 1.5; el += 0.05) {
      const d = fitDistance(model, el, width, height);
      for (let a = 0; a < 2 * Math.PI; a += 0.1) {
        for (const y of [-model.height / 2, model.height / 2]) {
          const z = Math.cos(a) * model.radius;
          const depth = d - (y * Math.sin(el) + z * Math.cos(el));
          expect(depth).toBeGreaterThan(0);
          expect(Math.abs((Math.sin(a) * model.radius * focal) / depth)).toBeLessThanOrEqual(width / 2);
          expect(Math.abs(((y * Math.cos(el) - z * Math.sin(el)) * focal) / depth)).toBeLessThanOrEqual(height / 2);
        }
      }
    }
  });
});

describe('placeLabels', () => {
  const frame = { width: 300, height: 200 };
  const label = (x: number, y: number, required = false): Label => ({ x, y, width: 80, height: 16, required });

  it('texte libre laissé en place, texte débordant ramené dans le cadre', () => {
    expect(placeLabels([label(10, 10), label(280, 195)], frame)).toEqual([{ x: 10, y: 10 }, { x: 220, y: 184 }]);
  });

  it('recouvrement : un nom obligatoire est décalé, un autre est masqué', () => {
    expect(placeLabels([label(10, 50, true), label(20, 55, true), label(30, 60)], frame)).toEqual([{ x: 10, y: 50 }, { x: 20, y: 66 }, null]);
  });

  it('quatre noms au même endroit restent tous lisibles', () => {
    const placed = placeLabels([0, 1, 2, 3].map(() => label(10, 190, true)), frame);
    const ys = placed.map((p) => p!.y).sort((a, b) => a - b);
    expect(ys).toEqual([136, 152, 168, 184]);
  });
});

describe('crossModel', () => {
  const keys = view.subjects.map((s) => s.key);
  const frame = { width: 900, height: 480 };
  const crossOf = (n: number) => crossView(view, keys.slice(0, n));
  const modelOf = (n: number, f = frame) => crossModel(view, shown, crossOf(n), f);

  it('sans sujet : la colonne ; sinon ligne, plan, espace', () => {
    expect(sceneModel(view, shown, null, frame)).toEqual(columnModel(view, shown));
    expect([1, 2, 3].map((n) => sceneModel(view, shown, crossOf(n), frame).kind)).toEqual(['line', 'plane', 'space']);
  });

  it.each([1, 2, 3])('%i sujet(s) : position p à p de la demi-arête, répondant toujours présent', (n) => {
    const model = modelOf(n);
    const cross = crossOf(n);
    const read = ({ x, y, z }: Vec3) => [x, y, z].slice(0, n).map((v) => v / model.radius);
    expect(model.points).toHaveLength(cross.placed.length);
    for (const p of model.points) {
      const { at } = cross.placed.find((c) => c.candidateId === p.candidateId)!;
      read(p.at).forEach((v, i) => expect(v).toBeCloseTo(at[i]!, 9));
      expect(p.best).toBe(cross.closest.includes(p.candidateId));
      expect(p.slot).toBe(shown.find((s) => s.candidateId === p.candidateId)?.slot ?? null);
      expect(p.unranked).toBe(view.candidates.find((c) => c.candidateId === p.candidateId)!.rank === null);
    }
    read(model.you!).forEach((v, i) => expect(v).toBeCloseTo(cross.respondent[i]!, 9));
    const slots = model.points.map((p) => p.slot !== null);
    expect(slots).toEqual([...slots].sort((a, b) => Number(a) - Number(b)));
  });

  it('à un sujet : une ligne par classé, le premier en haut, position inconnue comprise', () => {
    const unknown = { ...view, candidates: view.candidates.map((c, i) => (i === 1 ? { ...c, positions: c.positions.map(() => null) } : c)) };
    const model = crossModel(unknown, shown, crossView(unknown, [keys[0]!]), frame);
    expect(model.rows.map((r) => r.candidateId)).toEqual(ranked.map((c) => c.candidateId));
    const ys = model.rows.map((r) => r.y);
    expect(ys).toEqual([...ys].sort((a, b) => b - a));
    expect(model.points.map((p) => p.candidateId)).not.toContain(ranked[1]!.candidateId);
    for (const p of model.points) expect(p.at.y).toBe(model.rows.find((r) => r.candidateId === p.candidateId)!.y);
    expect(model.you!.y).toBeGreaterThan(ys[0]!);
  });

  it.each([288, 900])('à un sujet, cadre de %i px : hauteur de ligne exacte, tout tient dans la largeur', (width) => {
    const height = LINE_BANDS + 32 * ranked.length;
    const model = modelOf(1, { width, height });
    expect((model.rows[0]!.y - model.rows[1]!.y) * LINE_SCALE).toBeCloseTo(32);
    const insets = insetsOf(model, width);
    expect(insets.left + insets.right + 2 * model.radius * LINE_SCALE).toBeCloseTo(width);
    const focal = height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
    expect(focal / fitDistance(model, 0, width, height)).toBeCloseTo(LINE_SCALE);
  });

  it.each([
    [288, 400],
    [900, 480],
  ])('à deux sujets, le plan laisse leurs bandes aux pôles (%i × %i)', (width, height) => {
    const model = modelOf(2);
    const insets = insetsOf(model, width);
    const scale = height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360) / fitDistance(model, 0, width, height);
    expect(2 * model.radius * scale).toBeLessThanOrEqual(Math.min(width - insets.left - insets.right, height - insets.top - insets.bottom) + 1e-9);
  });

  it('aucun trait entre le répondant et un candidat ; milieu et pôles sans graduation', () => {
    for (const n of [1, 2, 3]) {
      const model = modelOf(n);
      const same = (a: Vec3, b: Vec3) => distance(a, b) < 1e-9;
      for (const g of model.guides) {
        const ends = [g.from, g.to];
        if (ends.some((e) => same(e, model.you!))) expect(model.points.some((p) => !same(p.at, model.you!) && ends.some((e) => same(e, p.at)) && g.tone !== 'drop' && g.tone !== 'you')).toBe(false);
      }
    }
  });
});

describe('placeLabels, vues croisées', () => {
  const frame = { width: 300, height: 200 };
  it('évite les points ; essaie les autres places avant de masquer', () => {
    const point = { x: 100, y: 90, width: 16, height: 16 };
    const label: Label = { x: 90, y: 92, width: 80, height: 16, required: false };
    expect(placeLabels([label], frame, [point])).toEqual([null]);
    expect(placeLabels([{ ...label, others: [{ x: 118, y: 92 }] }], frame, [point])).toEqual([{ x: 118, y: 92 }]);
  });
});
