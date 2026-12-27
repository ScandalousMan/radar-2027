import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { RankingList, type RankingRowView } from './RankingList';

const L = fr.ui.rankingList;

const subject = (subjectId: string, percent: number) => ({ subjectId, label: subjectId, percent, count: 2, hasQuestions: true });
const summary = { priorities: [subject('Santé', 70)], most: [subject('École', 90)], least: [], flat: null };

const rows: RankingRowView[] = [
  { id: 'a', name: 'Jeanne Dupont', rank: 1, tied: true, percent: 72, band: 'rather-aligned', withdrawn: false, summary },
  { id: 'b', name: 'Paul Martin', rank: 1, tied: true, percent: 72, band: 'rather-aligned', withdrawn: true, summary },
  { id: 'c', name: 'Lucie Bernard', rank: 3, tied: false, percent: 41, band: 'mixed', withdrawn: false, summary },
  { id: 'd', name: 'Marc Petit', rank: 4, tied: false, percent: 12, band: 'distant', withdrawn: false, summary },
];

function setup(selected: string[] = []) {
  const callbacks = { onOpen: vi.fn(), onToggleCompare: vi.fn(), onExpandedChange: vi.fn(), onOpenSubject: vi.fn() };
  renderWithIntl(<RankingList rows={rows} selected={selected} expanded={new Set(['b'])} {...callbacks} />);
  return callbacks;
}

describe('RankingList', () => {
  it('liste ordonnée : rang et « ex æquo » en texte, pourcentage, bande', () => {
    setup();
    const items = [...screen.getByRole('list', { name: L.label }).querySelectorAll<HTMLElement>(':scope > li')];
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent('Rang 1');
    expect(items[0]).toHaveTextContent(L.tied);
    expect(items[2]).not.toHaveTextContent(L.tied);
    expect(items[0]).toHaveTextContent(fr.results.band['rather-aligned']);
    expect(within(items[2]!).getByRole('meter', { name: 'Lucie Bernard' })).toHaveAttribute('aria-valuenow', '41');
    expect(items[1]).toHaveTextContent(fr.results.withdrawn);
  });

  it('nom en titre de niveau 3, écrit une seule fois ; boutons avant le résumé', () => {
    setup();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(rows.map((r) => r.name));
    const first = screen.getByRole('list', { name: L.label }).querySelector<HTMLElement>(':scope > li')!;
    expect(within(first).getAllByText('Jeanne Dupont')).toHaveLength(1);
    expect(within(first).getAllByRole('meter')).toHaveLength(1);
    const buttons = within(first).getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.lastElementChild!.textContent);
    expect(buttons.slice(0, 2)).toEqual([`${L.open} de Jeanne Dupont`, 'Comparer Jeanne Dupont']);
    expect(buttons[2]).toMatch(/^Santé, 70\s% avec Jeanne Dupont/);
  });

  it('résumé : ouverture d’un sujet et des autres sujets, candidat par candidat', async () => {
    const c = setup();
    await userEvent.click(screen.getByRole('button', { name: /^École, 90\s% avec Paul Martin/ }));
    expect(c.onOpenSubject).toHaveBeenCalledWith('b', 'École');
    await userEvent.click(screen.getByRole('button', { name: 'Masquer les autres sujets pour Paul Martin' }));
    expect(c.onExpandedChange).toHaveBeenCalledWith('b', false);
    await userEvent.click(screen.getByRole('button', { name: 'Voir les autres sujets pour Marc Petit' }));
    expect(c.onExpandedChange).toHaveBeenCalledWith('d', true);
  });

  it('Voir le détail et Comparer appellent leurs rappels ; aria-pressed', async () => {
    const c = setup(['a']);
    await userEvent.click(screen.getByRole('button', { name: `${L.open} de Paul Martin` }));
    expect(c.onOpen).toHaveBeenCalledWith('b');
    expect(screen.getByRole('button', { name: 'Comparer Jeanne Dupont' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Comparer Paul Martin' }));
    expect(c.onToggleCompare).toHaveBeenCalledWith('b');
  });

  it('3 sélectionnés : les autres restent focalisables, désactivés avec la raison', async () => {
    const c = setup(['a', 'b', 'c']);
    const fourth = screen.getByRole('button', { name: 'Comparer Marc Petit' });
    expect(fourth).toHaveAttribute('aria-disabled', 'true');
    expect(fourth).toHaveAccessibleDescription(L.compareDisabled);
    await userEvent.click(fourth);
    expect(c.onToggleCompare).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Comparer Lucie Bernard' }));
    expect(c.onToggleCompare).toHaveBeenCalledWith('c');
  });
});
