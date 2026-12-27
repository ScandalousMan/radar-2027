import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Answer } from '@/core';
import { syntheticReady } from '@/lib/results/fixtures';
import { placeView } from '@/lib/results/place';
import type { PlaceView } from '@/lib/results/types';
import { radarView } from '@/lib/results/view-model';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { stableHtml } from '../RadarChart/snapshot-html';
import { fakeEngine, stubWebgl } from '../PlaceScene/fake-engine';
import { fakePlaceView, LivePlace } from './fixtures';

const L = fr.ui.place;
const button = (name: string | RegExp) => within(screen.getByRole('list', { name: L.candidates.label })).getByRole('button', { name });
const wide = (container: HTMLElement) => container.querySelector('svg[data-radar="wide"]')!;
const drawn = (container: HTMLElement) => [...wide(container).querySelectorAll('g[data-series]')].map((g) => g.getAttribute('data-series'));

// Sans WebGL par défaut : la section retombe sur le radar.
beforeEach(() => {
  stubWebgl(false);
});
afterEach(() => {
  vi.restoreAllMocks();
});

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

  describe('colonne', () => {
    const view = (name: string) => screen.queryByRole('button', { name });

    async function withScene() {
      vi.restoreAllMocks();
      stubWebgl(true);
      const engine = fakeEngine();
      const rendered = renderWithIntl(<LivePlace view={fakePlaceView()} loadScene={engine.load} />);
      expect(rendered.container.querySelector('svg[data-radar]')).not.toBeNull();
      expect(view(L.view.top)).toHaveAttribute('aria-pressed', 'true');
      await waitFor(() => expect(view(L.view.column)).toHaveAttribute('aria-pressed', 'true'));
      return { ...rendered, engine };
    }

    it('par défaut dès que la scène est prête, radar avant ; tableau et légende sous la scène', async () => {
      const { container } = await withScene();
      expect(container.querySelector('svg[data-radar]')).toBeNull();
      const legend = within(screen.getByRole('list', { name: L.legend.label }));
      for (const text of [L.legend.edge, L.legend.best, L.legend.priority, L.legend.gap, L.legend.pattern]) expect(legend.getByText(norm(text))).toBeInTheDocument();
      expect(screen.getByText(fr.ui.radarChart.showTable)).toBeInTheDocument();
      const list = screen.getByRole('list', { name: L.candidates.label });
      expect([...list.querySelectorAll('[data-scene-dot]')].map((d) => d.getAttribute('data-scene-dot'))).toEqual(['1', '2', '3']);
      expect(list.querySelector('svg')).toBeNull();
    });

    it('vue du dessus et retour : même sélection, même scène', async () => {
      const { container, engine } = await withScene();
      await userEvent.click(button(/1$/));
      await userEvent.click(view(L.view.top)!);
      expect(drawn(container)).toEqual(['2', '3']);
      expect(container.querySelector('canvas')!.closest('[hidden]')).not.toBeNull();
      await userEvent.click(view(L.view.column)!);
      expect(container.querySelector('svg[data-radar]')).toBeNull();
      expect(button(/1$/)).toHaveAttribute('aria-pressed', 'false');
      expect(engine.load).toHaveBeenCalledTimes(1);
      expect(engine.createScene).toHaveBeenCalledTimes(1);
    });

    it('scène impossible : radar seul, sans choix de vue', () => {
      const { container } = renderWithIntl(<LivePlace view={fakePlaceView()} />);
      expect(view(L.view.column)).toBeNull();
      expect(view(L.view.top)).toBeNull();
      expect(container.querySelector('svg[data-radar]')).not.toBeNull();
      expect(container.querySelector('canvas')).toBeNull();
    });
  });

  describe('sujets croisés', () => {
    const subject = (key: string) => document.querySelector<HTMLElement>(`[data-place-subject="${key}"]`)!;
    const table = () => document.querySelector<HTMLDetailsElement>('details[data-position-table]')!;

    it('sujets clés d’abord ; tableau déplié sans scène ; tout retirer ramène le radar et les mêmes candidats', async () => {
      const { container } = renderWithIntl(<LivePlace view={fakePlaceView()} toggles={['k1']} />);
      const order = [...container.querySelectorAll('[data-place-subject]')].map((b) => b.getAttribute('data-place-subject'));
      expect(order.slice(0, 4)).toEqual(['t2', 't5', 't14', 't0']);
      expect(order).toHaveLength(18);
      await userEvent.click(subject('t2'));
      expect(table().open).toBe(true);
      expect(container.querySelector('svg[data-radar]')).toBeNull();
      expect(screen.getByText(/Les scores de proximité n’y figurent pas\./)).toHaveAttribute('aria-live', 'polite');
      expect(screen.getByText('5 candidats placés sur 7')).toBeInTheDocument();
      expect(button(/2$/)).toBeInTheDocument();
      await userEvent.click(subject('t2'));
      expect(drawn(container)).toEqual(['2', '3']);
      expect(screen.getByText(norm(L.agreementReading))).toBeInTheDocument();
    });

    it('quatrième sujet et sujet bloqué refusés, chacun avec sa raison', async () => {
      renderWithIntl(<LivePlace view={fakePlaceView({}, 7, ['t4'])} />);
      expect(subject('t4')).toHaveAttribute('aria-disabled', 'true');
      expect(subject('t4')).toHaveAccessibleDescription(/Trop peu de réponses.*Immigration/);
      await userEvent.click(subject('t4'));
      expect(subject('t4')).toHaveAttribute('aria-pressed', 'false');
      for (const key of ['t2', 't12', 't17']) await userEvent.click(subject(key));
      expect(subject('t0')).toHaveAccessibleDescription(L.subjects.full);
      expect(subject('t4')).toHaveAccessibleDescription(/Trop peu de réponses/);
      await userEvent.click(subject('t0'));
      expect(subject('t0')).toHaveAttribute('aria-pressed', 'false');
      expect(subject('t2')).not.toHaveAttribute('aria-disabled');
    });

    it('aucun candidat placé : phrase de R6', () => {
      const unplaced = { positions: fakePlaceView().axes.map(() => null) };
      const nobody = fakePlaceView(Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i, unplaced])));
      renderWithIntl(<LivePlace view={nobody} subjects={['t2', 't12']} />);
      expect(screen.getByText(/^Nous ne connaissons la position d’aucun candidat sur tous ces sujets à la fois/)).toBeInTheDocument();
    });

    async function withScene(subjects: string[]) {
      vi.restoreAllMocks();
      stubWebgl(true);
      const engine = fakeEngine();
      const rendered = renderWithIntl(<LivePlace view={fakePlaceView()} subjects={subjects} loadScene={engine.load} />);
      expect(table().open).toBe(true);
      await waitFor(() => expect(table().open).toBe(false));
      return { ...rendered, engine };
    }

    it('un sujet : les lignes remplacent la liste, position inconnue comprise, avec les mêmes refus', async () => {
      const { container } = await withScene(['t2']);
      expect(screen.getAllByRole('list', { name: L.candidates.label })).toHaveLength(1);
      const rows = [...container.querySelectorAll('[data-scene-row]')];
      expect(rows).toHaveLength(7);
      expect(rows[2]).toHaveTextContent(L.cross.unknownRow);
      await userEvent.click(button(/3$/));
      expect(button(/3$/)).toHaveAttribute('aria-pressed', 'false');
      await userEvent.click(button(/2$/));
      expect(button(/1$/)).toHaveAccessibleDescription(L.candidates.last);
      expect(container.querySelector('[data-place-rotate]')).toBeNull();
    });

    it('légende : « Vous », plus proche nommé, non classés à deux sujets ; rotation à trois seulement', async () => {
      const { container } = await withScene(['t2', 't12']);
      const legend = () => within(screen.getByRole('list', { name: L.legend.label }));
      expect(legend().getByText(L.legend.you)).toBeInTheDocument();
      expect(legend().getByText(/la plus proche de la vôtre : Camille Exemple 7/)).toBeInTheDocument();
      expect(legend().getByText(norm(L.legend.unranked))).toBeInTheDocument();
      expect(legend().queryByText(norm(L.legend.edge))).toBeNull();
      expect(container.querySelector('[data-place-rotate]')).toBeNull();
      await userEvent.click(subject('t17'));
      expect(legend().getByText(/Dominique Hors-Classement \(non classé\)/)).toBeInTheDocument();
      expect(container.querySelectorAll('[data-place-rotate]')).toHaveLength(4);
      for (const key of ['t2', 't12', 't17']) await userEvent.click(subject(key));
      expect(screen.getByRole('button', { name: L.view.column })).toHaveAttribute('aria-pressed', 'true');
    });
  });
  describe('fiche', () => {
    const subject = (key: string) => document.querySelector<HTMLElement>(`[data-place-subject="${key}"]`)!;
    const sheet = () => screen.queryByRole('dialog');
    const point = (ref: string) => document.querySelector<HTMLElement>(`[data-place-point="${ref}"]`);
    const rows = () => [...document.querySelectorAll('[data-sheet-row]')].map((r) => r.getAttribute('data-sheet-row'));

    async function withScene(subjects: string[] = []) {
      vi.restoreAllMocks();
      stubWebgl(true);
      const engine = fakeEngine();
      const rendered = renderWithIntl(<LivePlace view={fakePlaceView()} subjects={subjects} loadScene={engine.load} />);
      await waitFor(() => expect(rendered.container.querySelector('[data-place-scene] > [hidden]')).toBeNull());
      const pick = (ref: { candidateId: string; axisKey: string } | null) => act(() => engine.created[0]!.onPick(ref));
      return { ...rendered, engine, pick };
    }

    it('point activé : fiche du candidat ; clic dans le vide : fermée, focus rendu au point', async () => {
      const { pick } = await withScene();
      expect(sheet()).toBeNull();
      pick({ candidateId: 'k5', axisKey: 't3' });
      expect(sheet()).toHaveAccessibleName('Camille Exemple 5');
      expect(rows()).toEqual(['t3', 't2', 't5', 't14']);
      expect(within(sheet()!).getByRole('heading')).toHaveFocus();
      pick(null);
      expect(sheet()).toBeNull();
      expect(point('k5/t3')).toHaveFocus();
    });

    it('un nom coché n’ouvre pas la fiche, la remplace si elle est ouverte ; décoché, ne la change pas', async () => {
      const { pick } = await withScene();
      await userEvent.click(button(/4$/));
      expect(sheet()).toBeNull();
      await userEvent.click(button(/4$/));
      pick({ candidateId: 'k1', axisKey: 't3' });
      await userEvent.click(button(/6$/));
      expect(sheet()).toHaveAccessibleName('Camille Exemple 6');
      expect(rows()[0]).toBe('t3');
      expect(button(/6$/)).toHaveFocus();
      await userEvent.click(button(/6$/));
      await userEvent.click(button(/2$/));
      expect(sheet()).toHaveAccessibleName('Camille Exemple 6');
      // Échap ferme depuis la liste aussi.
      await userEvent.keyboard('{Escape}');
      expect(sheet()).toBeNull();
    });

    it('changer de vue ou de sujets ferme la fiche, sans reprendre le focus', async () => {
      const { pick } = await withScene();
      pick({ candidateId: 'k1', axisKey: 't3' });
      await userEvent.click(subject('t2'));
      expect(sheet()).toBeNull();
      expect(subject('t2')).toHaveFocus();
      pick({ candidateId: 'k1', axisKey: 't2' });
      expect(rows()).toEqual(['t2']);
      await userEvent.click(screen.getByRole('button', { name: L.view.top }));
      expect(sheet()).toBeNull();
    });

    it('clavier : colonne par sujet et candidat, radar pour les affichés, vue croisée par candidat', async () => {
      await withScene();
      point('k1/t0')!.focus();
      await userEvent.keyboard('{ArrowRight}{ArrowDown}{Enter}');
      expect(sheet()).toHaveAccessibleName('Camille Exemple 2');
      expect(rows()[0]).toBe('t1');
      await userEvent.click(within(sheet()!).getByRole('button', { name: L.sheet.close }));
      expect(point('k2/t1')).toHaveFocus();
      expect(point('k2/t1')).toHaveAccessibleName(new RegExp(`^Camille Exemple 2, Société\\s: accord ${fakePlaceView().candidates[1]!.agreements[1]}\\s%$`));

      await userEvent.click(screen.getByRole('button', { name: L.view.top }));
      document.querySelector<HTMLElement>('[data-place-point][tabindex="0"]')!.focus();
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
      expect(document.activeElement!.getAttribute('data-place-point')).toMatch(/^k3\//);

      await userEvent.click(subject('t2'));
      const placed = [...document.querySelectorAll('[data-place-point]')].map((n) => n.getAttribute('data-place-point'));
      expect(placed).toEqual(['k1/t2', 'k2/t2', 'k4/t2', 'k6/t2', 'k7/t2']);
      expect(point('k1/t2')).toHaveAccessibleName(/^Camille Exemple 1\s: Économie, /);
    });

    it('tableau, scène affichée ou non : même fiche, focus rendu au bouton de la ligne', async () => {
      renderWithIntl(<LivePlace view={fakePlaceView()} subjects={['t2', 't12']} />);
      const open = within(screen.getByRole('table')).getByRole('button', { name: '3. Camille Exemple 3, ouvrir la fiche' });
      await userEvent.click(open);
      expect(sheet()).toHaveAccessibleName('Camille Exemple 3');
      expect(rows()).toEqual(['t2', 't12']);
      await userEvent.keyboard('{Escape}');
      expect(sheet()).toBeNull();
      expect(document.activeElement).toHaveAttribute('data-place-open', 'k3');
      expect(point('k3/t2')).toBeNull();
    });
  });
});
