import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { extremesOf, pointAt, segmentsOf } from './geometry';
import { RadarChart } from './RadarChart';
import { RadarTable } from './RadarTable';

const L = fr.ui.radarChart;
const axes = [
  { key: 'eco', label: 'Économie', priority: true },
  { key: 'sante', label: 'Santé', priority: false },
  { key: 'def', label: 'Défense', priority: false },
  { key: 'others', label: '', priority: false },
];
const one = [{ slot: 1 as const, name: 'Jeanne Dupont', values: [80, 20, null, 55] }];
const four = ([1, 2, 3, 4] as const).map((slot) => ({ slot, name: `C${slot}`, values: [80, slot * 10, 50, 55] }));

describe('géométrie du radar', () => {
  it('premier axe en haut, 0 au centre, 100 au bord', () => {
    const c = { x: 100, y: 100 };
    expect(pointAt(0, 4, 100, 50, c)).toEqual({ x: 100, y: 50 });
    expect(pointAt(2, 4, 0, 50, c)).toEqual(c);
    expect(pointAt(1, 4, 40, 50, c).x).toBeCloseTo(120);
  });

  it('un axe sans donnée est enjambé, jamais ramené à zéro', () => {
    expect(segmentsOf([1, 2, null, 4, 5])).toEqual([
      { from: 0, to: 1, gap: false },
      { from: 1, to: 3, gap: true },
      { from: 3, to: 4, gap: false },
      { from: 4, to: 0, gap: false },
    ]);
    // Aucun trait par le centre : il se lirait comme une valeur nulle.
    expect(segmentsOf([1, 2, null, 4])).toEqual([
      { from: 0, to: 1, gap: false },
      { from: 3, to: 0, gap: false },
    ]);
    expect(segmentsOf([1, null, null])).toEqual([]);
    expect(segmentsOf([null, 1, 2])).toEqual([{ from: 1, to: 2, gap: false }]);
  });

  it('extrêmes : ex æquo tous cités, zéro réel conservé', () => {
    expect(extremesOf([0, 100, null, 100])).toEqual({ max: 100, min: 0, closest: [1, 3], farthest: [0], missing: [2] });
    expect(extremesOf([null, null])).toMatchObject({ max: null, min: null, closest: [], missing: [0, 1] });
  });
});

describe('RadarChart', () => {
  it.each(['wide', 'compact'])('%s : la position de chaque point redonne la valeur reçue (SC-006)', (kind) => {
    const { container } = renderWithIntl(<RadarChart axes={axes} series={one} />);
    const svg = container.querySelector(`svg[data-radar="${kind}"]`)!;
    const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    const radius = kind === 'wide' ? 165 : 130;
    const drawn = [...svg.querySelectorAll('[data-point]')].map((g) => {
      const hit = g.querySelector('circle')!;
      return [g.getAttribute('data-point'), Math.round((Math.hypot(Number(hit.getAttribute('cx')) - w! / 2, Number(hit.getAttribute('cy')) - h! / 2) / radius) * 100)];
    });
    expect(drawn).toEqual([
      ['1/eco', 80],
      ['1/sante', 20],
      ['1/others', 55],
    ]);
    expect(svg.querySelectorAll('line[data-gap="true"]')).toHaveLength(0);
    expect(svg.querySelectorAll('line[data-gap="false"]')).toHaveLength(2);
  });

  it('résumé écrit : plus proche, plus éloigné, sans données ; image nommée par ce résumé', () => {
    const { container } = renderWithIntl(<RadarChart axes={axes} series={one} />);
    const summary = norm(container.querySelector('[data-summary="1"]')!.textContent!);
    expect(summary).toBe('Jeanne Dupont : le plus proche de vous sur Économie (80 %), le plus éloigné sur Santé (20 %). Données insuffisantes : Défense.');
    for (const img of screen.getAllByRole('img', { hidden: true })) expect(img).toHaveAccessibleName(/Jeanne Dupont/);
  });

  it('quatre séries : motifs de trait et formes distincts, légende nommée', () => {
    const { container } = renderWithIntl(<RadarChart axes={axes} series={four} />);
    const wide = container.querySelector('svg[data-radar="wide"]')!;
    const dashes = [1, 2, 3, 4].map((s) => wide.querySelector(`g[data-series="${s}"] line`)!.getAttribute('stroke-dasharray'));
    expect(new Set(dashes).size).toBe(4);
    expect(within(screen.getByRole('list', { name: L.legend })).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['C1', 'C2', 'C3', 'C4']);
  });

  it('tableau : exactement les valeurs tracées, « données insuffisantes » sinon', () => {
    renderWithIntl(<RadarChart axes={axes} series={one} withTable />);
    const cells = within(screen.getByRole('table', { hidden: true })).getAllByRole('cell', { hidden: true });
    expect(cells.map((c) => norm(c.textContent!))).toEqual(['80 %', '20 %', L.missingAxis, '55 %']);
  });
});

describe('RadarTable', () => {
  it('repliée par défaut, sans attribut open', () => {
    renderWithIntl(<RadarTable axes={axes} series={one} />);
    expect(screen.getByRole('group')).not.toHaveAttribute('open');
  });

  it('defaultOpen : dépliée d’emblée, le repli du lecteur survit à un nouveau rendu', () => {
    const { rerender } = renderWithIntl(<RadarTable axes={axes} series={one} defaultOpen />);
    const details = screen.getByRole('group');
    expect(details).toHaveAttribute('open');
    fireEvent.click(screen.getByText(L.showTable));
    expect(details).not.toHaveAttribute('open');
    rerender(<RadarTable axes={axes} series={four} defaultOpen />);
    expect(screen.getByRole('group')).not.toHaveAttribute('open');
  });
});
