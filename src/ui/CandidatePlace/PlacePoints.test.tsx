import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils';
import { createLocator, type PointRef } from '../PlaceScene';
import { PlacePoints, type PlacePoint } from './PlacePoints';

const row = (candidateId: string, axes: string[]): PlacePoint[] => axes.map((axisKey) => ({ candidateId, axisKey, value: '50', label: `${candidateId} ${axisKey}` }));

function mount(rows: PlacePoint[][]) {
  const onOpen = vi.fn();
  const locator = createLocator();
  function Live() {
    const [current, setCurrent] = useState<PointRef | null>(null);
    return <PlacePoints rows={rows} label="Points" current={current} onCurrent={setCurrent} onOpen={onOpen} locator={locator} />;
  }
  return { onOpen, locator, ...renderWithIntl(<Live />) };
}
const names = () => screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
const focused = () => document.activeElement!.getAttribute('data-place-point');

describe('PlacePoints', () => {
  const column = [row('a', ['x', 'y', 'z']), row('b', ['x', 'z']), row('c', ['y'])];

  it('un seul arrêt de tabulation ; seule la ligne courante est présente ; le pointeur traverse', async () => {
    const { container } = mount(column);
    expect(names()).toEqual(['a x', 'a y', 'a z']);
    await userEvent.tab();
    expect(focused()).toBe('a/x');
    await userEvent.tab();
    expect(document.body).toHaveFocus();
    expect(container.querySelector('[data-place-points]')).toHaveClass('pointer-events-none');
    expect(container.querySelector('[data-place-point="a/x"]')).toHaveAttribute('data-value', '50');
  });

  it('gauche et droite : sujet, en boucle ; haut et bas : candidat, sur le même sujet ou à défaut au même rang', async () => {
    mount(column);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('a/z');
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('b/z');
    expect(names()).toEqual(['b x', 'b z']);
    await userEvent.keyboard('{ArrowDown}');
    expect(focused()).toBe('c/y');
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    expect(focused()).toBe('c/y');
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowRight}');
    expect(focused()).toBe('a/y');
  });

  it('Entrée et Espace ouvrent la fiche du point', async () => {
    const { onOpen } = mount([row('a', ['x']).concat(row('b', ['x']))]);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}{ArrowRight} ');
    expect(onOpen.mock.calls).toEqual([[{ candidateId: 'a', axisKey: 'x' }], [{ candidateId: 'b', axisKey: 'x' }]]);
  });

  it('boutons posés sur les points, à chaque annonce', () => {
    const { locator, container } = mount(column);
    act(() => locator.update(({ axisKey }) => (axisKey === 'y' ? { x: 12, y: 34 } : null)));
    expect(container.querySelector<HTMLElement>('[data-place-point="a/y"]')!.style.transform).toContain('translate(12px, 34px)');
  });

  it('aucun point : rien', () => {
    const { container } = mount([]);
    expect(container).toBeEmptyDOMElement();
  });
});
