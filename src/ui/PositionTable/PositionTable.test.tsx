import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { crossView } from '@/lib/results/place';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { fakePlaceView } from '../CandidatePlace/fixtures';
import { PositionTable } from './PositionTable';

const L = fr.ui.positionTable;
const view = fakePlaceView({ 1: { withdrawn: true } });

function rowsOf(subjects: string[]) {
  const cross = crossView(view, subjects);
  const rendered = renderWithIntl(<PositionTable view={view} cross={cross} defaultOpen />);
  const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1).map((row) => [...row.children].map((c) => norm(c.textContent!)));
  return { ...rendered, cross, rows };
}

describe('PositionTable', () => {
  it('répondant, classés par rang, puis non classés', () => {
    const { rows, cross } = rowsOf(['t2', 't12']);
    expect(rows[0]).toEqual(['Vous', norm('plutôt « Intervention publique »'), 'entre les deux']);
    expect(rows.slice(1).map((r) => r[0]!.split(' · ')[0])).toEqual([...[1, 2, 3, 4, 5, 6, 7].map((i) => `${i}. Camille Exemple ${i}`), 'Dominique Hors-Classement']);
    expect(rows[1]![0]).toContain(fr.results.withdrawn);
    expect(rows.at(-1)![0]).toContain(L.unranked);
    const closest = rows.slice(1).filter((r) => r[0]!.includes(L.closest));
    expect(closest).toHaveLength(cross.closest.length);
  });

  it('côté en toutes lettres et accord, ou position inconnue ; aucune position chiffrée', () => {
    const { rows } = rowsOf(['t2', 't12']);
    view.candidates.forEach((c, i) => {
      [2, 12].forEach((axis, k) => {
        const cell = rows[i + 1]![k + 1]!;
        const side = c.positions[axis]?.side;
        if (!side) expect(cell).toContain(L.unknown);
        else if (side.degree === 'between') expect(cell).toContain('entre les deux');
        else expect(cell).toContain(norm(`${side.degree === 'rather' ? 'plutôt' : 'nettement'} « ${view.subjects[axis]!.terms[side.pole]} »`));
        const agreement = c.agreements[axis];
        expect(cell).toContain(agreement == null ? L.noAgreement : `accord ${agreement} %`);
        expect(cell.replace(/accord \d+ %/, '')).not.toMatch(/\d/);
      });
    });
  });

  it('un sujet : classés seulement ; blocs aux mêmes textes', () => {
    const { container, rows } = rowsOf(['t2']);
    expect(rows).toHaveLength(8);
    const blocks = [...container.querySelectorAll('[data-layout="blocks"] > li')];
    expect(blocks.map((b) => norm(b.querySelector('dd')!.textContent!))).toEqual(rows.map((r) => r[1]));
  });

  it('un bouton par ligne de candidat, avec `onOpen` seulement', async () => {
    const onOpen = vi.fn();
    const cross = crossView(view, ['t2', 't12']);
    const { rerender } = renderWithIntl(<PositionTable view={view} cross={cross} defaultOpen onOpen={onOpen} />);
    const buttons = within(screen.getByRole('table')).getAllByRole('button');
    expect(buttons).toHaveLength(8);
    expect(buttons[7]).toHaveAccessibleName('Dominique Hors-Classement, ouvrir la fiche');
    await userEvent.click(buttons[1]!);
    expect(onOpen.mock.calls).toEqual([['k2']]);
    rerender(<PositionTable view={view} cross={cross} defaultOpen />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
