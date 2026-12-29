import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { ComparisonQuestion, type ComparisonQuestionCell } from './ComparisonQuestion';

const base = { quote: 'Une citation', source: { title: 'Titre', url: 'https://exemple.invalid/a', date: '2026' }, detailState: 'ready' as const, reportHref: 'https://exemple.invalid/signal' };
const a: ComparisonQuestionCell = { ...base, candidateId: 'a', name: 'Jeanne Dupont', slot: 1, position: 2, evidence: 'programme' };
const b: ComparisonQuestionCell = { ...base, candidateId: 'b', name: 'Paul Martin', slot: 2, position: -1, evidence: 'livre_plateforme' };

const cellOf = (container: HTMLElement, id: string) => within(container.querySelector<HTMLElement>(`[data-candidate="${id}"]`)!);

describe('ComparisonQuestion', () => {
  it('énoncé en titre, réponse, puis position, preuve et signalement nommé de chaque candidat', () => {
    const { container } = renderWithIntl(<ComparisonQuestion questionId="avec-situation" text="Énoncé" answer={1} cells={[a, b]} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Énoncé' })).toBeInTheDocument();
    expect(container).toHaveTextContent(`${fr.ui.questionDetail.yourAnswer} : ${fr.ui.likert.agree}`);
    expect(cellOf(container, 'a').getByText(fr.ui.positionCard.value.plus2)).toBeInTheDocument();
    expect(cellOf(container, 'b').getByText(fr.ui.positionCard.value.minus1)).toBeInTheDocument();
    expect(cellOf(container, 'b').getByText('Une citation')).toBeInTheDocument();
    expect(cellOf(container, 'b').getByRole('link', { name: new RegExp(fr.ui.questionDetail.report) })).toHaveAccessibleName(/Paul Martin/);
  });

  it('mention d’accord facultative : écrite si elle est donnée, absente sinon', () => {
    const { container } = renderWithIntl(<ComparisonQuestion questionId="avec-situation" text="Énoncé" answer={1} cells={[{ ...a, agreement: 'close' }, b]} />);
    expect(cellOf(container, 'a').getByText(new RegExp(fr.results.agreement.close))).toBeInTheDocument();
    for (const label of Object.values(fr.results.agreement)) expect(container.querySelector('[data-candidate="b"]')).not.toHaveTextContent(` · ${label}`);
  });

  it('lien « En savoir plus » relié à son énoncé, seulement si la question est expliquée (018)', () => {
    const question = <ComparisonQuestion questionId="avec-situation" text="Énoncé" answer={1} cells={[a, b]} />;
    const { rerender } = renderWithIntl(question);
    expect(screen.queryByRole('button', { name: fr.ui.explanation.open })).toBeNull();
    rerender(<ExplanationsProvider questions={['avec-situation']}>{question}</ExplanationsProvider>);
    expect(screen.getByRole('button', { name: fr.ui.explanation.open })).toHaveAccessibleDescription('Énoncé');
  });

  it('position inconnue : ni preuve ni signalement', () => {
    const { container } = renderWithIntl(<ComparisonQuestion questionId="avec-situation" text="Énoncé" answer={0} cells={[a, { ...b, position: null, evidence: null }]} />);
    expect(cellOf(container, 'b').getByText(fr.ui.questionDetail.unknown)).toBeInTheDocument();
    expect(cellOf(container, 'b').queryByRole('link')).not.toBeInTheDocument();
  });
});
