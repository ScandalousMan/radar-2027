import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { ComparisonDetail, type ComparisonDetailGroup } from './ComparisonDetail';

const cell = { quote: 'Une citation', source: { title: 'Titre', url: 'https://exemple.invalid/a', date: '2026' }, detailState: 'ready' as const };
const groups: ComparisonDetailGroup[] = [
  {
    key: 'eco',
    label: 'Économie',
    questions: [
      {
        questionId: 'q1',
        text: 'Énoncé',
        answer: 1,
        cells: [
          { ...cell, candidateId: 'a', name: 'Jeanne Dupont', slot: 1, position: 2, agreement: 'close', evidence: 'programme', reportHref: 'https://exemple.invalid/signal' },
          { ...cell, candidateId: 'b', name: 'Paul Martin', slot: 2, position: null, agreement: null, evidence: null, reportHref: 'https://exemple.invalid/jamais' },
        ],
      },
    ],
  },
];

describe('ComparisonDetail', () => {
  it('thème fermé : rien du détail ; ouvert : positions, signalement nommé, aucun lien sans position', async () => {
    const onOpen = vi.fn();
    renderWithIntl(<ComparisonDetail groups={groups} onOpen={onOpen} />);
    expect(screen.queryByText('Énoncé')).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('Économie'));
    expect(await screen.findByText('Énoncé')).toBeInTheDocument();
    expect(onOpen).toHaveBeenCalled();
    expect(screen.getByText(fr.ui.questionDetail.unknown)).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: new RegExp(fr.ui.questionDetail.report) });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName(/Jeanne Dupont/);
  });
});
