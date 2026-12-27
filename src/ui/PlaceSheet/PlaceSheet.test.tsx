import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { placeSheet } from '@/lib/results/place';
import type { PlaceView } from '@/lib/results/types';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { fakePlaceView } from '../CandidatePlace/fixtures';
import { PlaceSheet } from './PlaceSheet';

const L = fr.ui.place.sheet;
const left = (n: Element) => parseFloat((n as HTMLElement).style.left);

function mount(id: string, subjects: string[], view: PlaceView = fakePlaceView()) {
  const onClose = vi.fn();
  const sheet = placeSheet(view, id, subjects, 't1');
  const rendered = renderWithIntl(<PlaceSheet sheet={sheet} slot={1} anchor={null} onClose={onClose} />);
  const dialog = screen.getByRole('dialog', { name: sheet.name });
  const row = (key: string) => dialog.querySelector<HTMLElement>(`[data-sheet-row="${key}"]`)!;
  return { ...rendered, onClose, sheet, dialog, row, text: (n: Element) => norm(n.textContent!) };
}

describe('PlaceSheet', () => {
  it('non modale, nommée par le candidat, focus sur le titre, fermeture par le bouton', async () => {
    const { dialog, onClose, text } = mount('k3', []);
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(within(dialog).getByRole('heading', { name: 'Camille Exemple 3' })).toHaveFocus();
    expect(text(dialog)).toContain('Rang 3 · score de proximité 65 %');
    const close = within(dialog).getByRole('button', { name: L.close });
    expect(close).toHaveClass('min-h-touch', 'min-w-touch');
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('chaque sujet : losange, point rond, côtés en toutes lettres et accord ; aucune position chiffrée', () => {
    const view = fakePlaceView();
    const { row, sheet, text } = mount('k3', ['t2', 't12'], view);
    for (const r of sheet.rows) {
      const node = row(r.key);
      expect(left(node.querySelector('[data-sheet-you]')!)).toBeCloseTo(((r.respondent!.at + 1) / 2) * 100, 3);
      if (r.candidate) expect(left(node.querySelector('[data-sheet-candidate]')!)).toBeCloseTo(((r.candidate.at + 1) / 2) * 100, 3);
      expect(text(node.querySelector('[data-sheet-agreement]')!)).toBe(r.agreement === null ? L.noAgreement : `Accord ${r.agreement} %`);
      const sides = text(node.querySelector('[data-sheet-sides]')!);
      expect(sides).toMatch(/^Vous : (entre les deux|plutôt «|nettement «).*Camille Exemple 3 : /);
      expect(sides.replaceAll('Camille Exemple 3', '')).not.toMatch(/\d/);
      expect(node).toHaveTextContent(r.terms.negative);
      expect(node).toHaveTextContent(r.terms.positive);
    }
  });

  it.each([
    ['opposed-answers', L.gap['opposed-answers']],
    ['secondary-questions', L.gap['secondary-questions']],
    ['unknown-positions', L.gap['unknown-positions'].replace('{name}', 'Camille Exemple 1')],
  ] as const)('avertissement selon la cause : %s', (cause, sentence) => {
    const { row, container } = mount('k1', ['t2', 't3'], fakePlaceView({ 1: { gapCauses: fakePlaceView().axes.map((_, i) => (i === 2 ? cause : null)) } }));
    expect(norm(row('t2').querySelector('[data-sheet-gap]')!.textContent!)).toBe(norm(sentence));
    expect(container.querySelectorAll('[data-sheet-gap]')).toHaveLength(1);
  });

  it('non classé ; positions inconnues dites, accord gardé', () => {
    const view = fakePlaceView({ 8: { positions: fakePlaceView().axes.map(() => null), agreements: fakePlaceView().axes.map(() => 40) } }, 7, ['t4']);
    const { dialog, row, text } = mount('k8', ['t2', 't4'], view);
    expect(dialog).toHaveTextContent(L.unranked);
    expect(text(row('t2'))).toContain('Trop peu de positions connues pour situer Dominique Hors-Classement sur ce sujet.');
    expect(text(row('t2'))).toContain('Accord 40 %');
    expect(row('t2')).not.toHaveTextContent(L.unknownRespondent);
    expect(row('t4')).toHaveTextContent(L.unknownRespondent);
    expect(dialog.querySelector('[data-sheet-candidate]')).toBeNull();
  });
});
