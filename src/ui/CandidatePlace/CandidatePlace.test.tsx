import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Answer } from '@/core';
import { syntheticReady } from '@/lib/results/fixtures';
import { placeView } from '@/lib/results/place';
import type { PlaceView } from '@/lib/results/types';
import { radarView } from '@/lib/results/view-model';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { stableHtml } from '../RadarChart/snapshot-html';
import { fakePlaceView, LivePlace } from './fixtures';

const L = fr.ui.place;
const button = (name: string | RegExp) => within(screen.getByRole('list', { name: L.candidates.label })).getByRole('button', { name });
const wide = (container: HTMLElement) => container.querySelector('svg[data-radar="wide"]')!;
const drawn = (container: HTMLElement) => [...wide(container).querySelectorAll('g[data-series]')].map((g) => g.getAttribute('data-series'));

describe('CandidatePlace', () => {
  it('sélection par défaut : le radar publié avant la 015, à l’identique (SC-002)', async () => {
    const data = syntheticReady('full', (i) => ((i % 5) - 2) as Answer);
    const { container } = renderWithIntl(
      <LivePlace view={placeView(data)!} toRadar={(_, { shown }) => radarView(data, shown.map((s) => s.candidateId), shown.map((s) => s.slot))} />,
    );
    await expect(stableHtml(container.querySelector('figure')!.outerHTML)).toMatchFileSnapshot('../RadarChart/__snapshots__/radar-default.full.html');
  });

  it('liste : classés seulement, dans l’ordre, trois cochés', () => {
    renderWithIntl(<LivePlace view={fakePlaceView()} />);
    const buttons = within(screen.getByRole('list', { name: L.candidates.label })).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual([1, 2, 3, 4, 5, 6, 7].map((i) => `Camille Exemple ${i}`));
    expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true', 'true', 'false', 'false', 'false', 'false']);
    expect(screen.getByText('3 sur 4 au plus')).toBeInTheDocument();
  });

  it('quatre affichés : le cinquième est refusé, raison reliée', async () => {
    const { container } = renderWithIntl(<LivePlace view={fakePlaceView()} />);
    await userEvent.click(button(/4$/));
    expect(drawn(container)).toEqual(['1', '2', '3', '4']);
    expect(button(/5$/)).toHaveAttribute('aria-disabled', 'true');
    expect(button(/5$/)).toHaveAccessibleDescription(L.candidates.limit);
    await userEvent.click(button(/5$/));
    expect(button(/5$/)).toHaveAttribute('aria-pressed', 'false');
    expect(button(/1$/)).not.toHaveAttribute('aria-disabled');
  });

  it('retrait : les autres gardent leur emplacement ; le dernier ne se retire pas', async () => {
    const { container } = renderWithIntl(<LivePlace view={fakePlaceView()} />);
    await userEvent.click(button(/1$/));
    expect(drawn(container)).toEqual(['2', '3']);
    await userEvent.click(button(/2$/));
    expect(button(/3$/)).toHaveAccessibleDescription(L.candidates.last);
    await userEvent.click(button(/3$/));
    expect(button(/3$/)).toHaveAttribute('aria-pressed', 'true');
  });

  it('radar impossible : tableau déplié aux valeurs de l’accord, phrase d’explication', () => {
    const view: PlaceView = fakePlaceView({ 1: { agreements: fakePlaceView().axes.map((_, i) => (i < 2 ? 60 : null)) } });
    const { container } = renderWithIntl(<LivePlace view={view} toggles={['k2', 'k3']} />);
    expect(screen.getByText(L.noRadar)).toBeInTheDocument();
    expect(container.querySelector('svg[data-radar]')).toBeNull();
    const cells = within(screen.getByRole('table')).getAllByRole('cell');
    expect(cells.slice(0, 3).map((c) => norm(c.textContent!))).toEqual(['60 %', '60 %', fr.ui.radarChart.missingAxis]);
  });

  it('candidat retiré : mention écrite', () => {
    renderWithIntl(<LivePlace view={fakePlaceView({ 2: { withdrawn: true } })} />);
    expect(button(new RegExp(fr.results.withdrawn))).toHaveAttribute('data-place-candidate', 'k2');
  });
});
