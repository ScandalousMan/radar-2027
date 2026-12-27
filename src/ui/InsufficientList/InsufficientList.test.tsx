import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { InsufficientList, type InsufficientRowView } from './InsufficientList';

const subject = (subjectId: string, percent: number) => ({ subjectId, label: subjectId, percent, count: 2, hasQuestions: true });

const rows: InsufficientRowView[] = [
  { id: 'a', name: 'Jeanne Dupont', reason: { kind: 'too-few-positions', known: 1, answered: 3, required: 2 }, coverage: 0.379, withdrawn: false, summary: null },
  { id: 'b', name: 'Paul Martin', reason: { kind: 'too-few-on-priorities', known: 17, answered: 21 }, coverage: 0.5, withdrawn: true, summary: { priorities: [subject('Santé', 40)], most: [subject('École', 90)], least: [], flat: null } },
];

function setup(list: readonly InsufficientRowView[] = rows) {
  const callbacks = { onOpen: vi.fn(), onToggleCompare: vi.fn(), onExpandedChange: vi.fn(), onOpenSubject: vi.fn() };
  return { ...callbacks, ...renderWithIntl(<InsufficientList rows={list} selected={[]} expanded={new Set()} {...callbacks} />) };
}

describe('InsufficientList', () => {
  it('titre, raison, part connue et statut en texte', () => {
    setup();
    const section = screen.getByRole('region', { name: fr.results.insufficient.title });
    const items = [...section.querySelectorAll<HTMLElement>('li[data-candidate]')];
    expect(items[0]).toHaveTextContent('Nous connaissons 1 de ses positions sur vos 3 réponses. Il en faudrait 2.');
    expect(items[1]).toHaveTextContent('Nous connaissons 17 de ses positions sur vos 21 réponses, mais pas assez sur vos sujets clés pour le classer.');
    expect(items[0]).toHaveTextContent(fr.ui.insufficientList.status);
    expect(items[1]).toHaveTextContent(fr.results.withdrawn);
    expect(items[0]).toHaveTextContent(/Position connue sur\s38\s% des questions/);
    expect(items[1]).toHaveTextContent(/Position connue sur\s50\s% des questions/);
    expect(section).not.toHaveTextContent(/Rang/);
    expect(within(section).queryByRole('meter')).toBeNull();
    expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Jeanne Dupont', 'Paul Martin']);
    expect(within(section).getByRole('link', { name: fr.results.insufficient.methodology })).toHaveAttribute('href', '/methodologie#calcul');
  });

  it.each([
    [{ kind: 'too-few-positions', known: 0, answered: 21, required: 13 }, 'Nous ne connaissons aucune de ses positions sur vos 21 réponses. Il en faudrait 13.'],
    [{ kind: 'too-few-positions', known: 0, answered: 1, required: 1 }, 'Nous ne connaissons aucune de ses positions sur votre réponse. Il en faudrait 1.'],
    [{ kind: 'too-few-on-priorities', known: 1, answered: 1 }, 'Nous connaissons 1 de ses positions sur votre réponse, mais pas assez sur vos sujets clés pour le classer.'],
    [{ kind: 'no-answer' }, fr.ui.insufficientList.reason.noAnswer],
  ] as const)('raison %o', (reason, text) => {
    setup([{ ...rows[0]!, reason }]);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('même résumé que les classés, absent sans sujet avec score', async () => {
    const { onOpenSubject, onExpandedChange } = setup();
    expect(screen.getAllByRole('heading', { level: 4, name: fr.ui.subjectSummary.priorities })).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: /^Santé, 40\s% avec Paul Martin/ }));
    expect(onOpenSubject).toHaveBeenCalledWith('b', 'Santé');
    await userEvent.click(screen.getByRole('button', { name: 'Voir les autres sujets pour Paul Martin' }));
    expect(onExpandedChange).toHaveBeenCalledWith('b', true);
  });

  it('ouvrir et comparer', async () => {
    const { onOpen, onToggleCompare } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Voir le détail de Jeanne Dupont' }));
    await userEvent.click(screen.getByRole('button', { name: 'Comparer Paul Martin' }));
    expect(onOpen).toHaveBeenCalledWith('a');
    expect(onToggleCompare).toHaveBeenCalledWith('b');
  });

  it('vide : rien n’est rendu', () => {
    const { container } = setup([]);
    expect(container).toBeEmptyDOMElement();
  });
});
