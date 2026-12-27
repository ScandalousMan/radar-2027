import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import fr from '@/i18n/messages/fr.json';
import type { ComparisonQuestionCell, ComparisonQuestionView } from '../ComparisonQuestion';
import { CandidateDifferences, type CandidateDifferencesProps } from './CandidateDifferences';

const options = [1, 2, 3, 4].map((i) => ({ id: `c${i}`, name: `Candidate ou candidat ${i}` }));

const cell = (i: 1 | 2, position: ComparisonQuestionCell['position'], detailState: ComparisonQuestionCell['detailState']): ComparisonQuestionCell => ({
  candidateId: `c${i}`,
  name: `Candidate ou candidat ${i}`,
  slot: i,
  position,
  evidence: 'programme',
  detailState,
  ...(detailState === 'ready' ? { quote: 'Citation fictive de démonstration.', source: { title: 'Source fictive', url: 'https://exemple.invalid/source', date: '12 mars 2026' } } : {}),
  ...(detailState === 'loading' ? {} : { reportHref: 'https://exemple.invalid/signalement', reportEmailHref: 'mailto:contact@exemple.invalid' }),
});
const question = (i: number, detailState: ComparisonQuestionCell['detailState'] = 'ready'): ComparisonQuestionView => ({
  questionId: `q${i}`,
  text: `Énoncé fictif ${i} soumis à l’accord.`,
  answer: 1,
  cells: [cell(1, 2, detailState), cell(2, i < 3 ? -2 : -1, detailState)],
});

function Stateful(props: CandidateDifferencesProps) {
  const [pair, setPair] = useState(props.pair);
  return <CandidateDifferences {...props} pair={pair} onPairChange={setPair} />;
}

const meta = {
  title: 'UI/CandidateDifferences',
  component: CandidateDifferences,
  args: { options, pair: ['c1', 'c2'], onPairChange: fn(), questions: [1, 2, 3, 4, 5].map((i) => question(i)), state: 'gaps', detailState: 'ready', onNear: fn(), onRetry: fn() },
  render: (args) => <Stateful {...args} />,
} satisfies Meta<typeof CandidateDifferences>;

export default meta;
type Story = StoryObj<typeof meta>;

const etroit = { viewport: { value: 'mobile320', isRotated: false } };

export const CinqEcarts: Story = { name: 'Cinq écarts' };
export const UnSeul: Story = { name: 'Un seul écart', args: { questions: [question(1)] } };
export const MemesPositions: Story = { name: 'Mêmes positions', args: { questions: [], state: 'same' } };
export const RienAComparer: Story = { name: 'Rien à comparer', args: { questions: [], state: 'nothing-shared' } };
export const SourcesEnChargement: Story = { name: 'Sources en chargement', args: { questions: [question(1, 'loading'), question(2, 'loading')], detailState: 'loading' } };
export const SourcesEnErreur: Story = { name: 'Sources en erreur', args: { questions: [question(1, 'error'), question(2, 'error')], detailState: 'error' } };
export const Echange: Story = {
  name: 'Échange des deux candidats',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [first, second] = [canvas.getByLabelText(fr.results.differences.first), canvas.getByLabelText(fr.results.differences.second)];
    await userEvent.selectOptions(first, 'c2');
    await expect(first).toHaveValue('c2');
    await expect(second).toHaveValue('c1');
  },
};
export const Etroit320: Story = { name: 'Étroit 320 px', globals: etroit };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
export const Sombre320Erreur: Story = { name: 'Thème sombre, 320 px, sources en erreur', args: { questions: [question(1, 'error')], detailState: 'error' }, globals: { ...etroit, theme: 'sombre' } };
