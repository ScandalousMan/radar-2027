import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { FILE } from '../QuestionExplanation/fixture';
import { ComparisonQuestion, type ComparisonQuestionCell } from './ComparisonQuestion';

const cell = (i: 1 | 2 | 3, position: ComparisonQuestionCell['position'], extra: Partial<ComparisonQuestionCell> = {}): ComparisonQuestionCell => ({
  candidateId: `c${i}`,
  name: `Candidate ou candidat ${i}`,
  slot: i,
  position,
  evidence: position === null ? null : 'programme',
  quote: 'Citation fictive de démonstration.',
  source: { title: 'Source fictive', url: 'https://exemple.invalid/source', date: '12 mars 2026' },
  detailState: 'ready',
  reportHref: 'https://exemple.invalid/signalement',
  reportEmailHref: 'mailto:contact@exemple.invalid',
  ...extra,
});

const meta = {
  title: 'UI/ComparisonQuestion',
  component: ComparisonQuestion,
  args: { questionId: 'avec-situation', text: 'Énoncé fictif soumis à l’accord.', answer: 1, cells: [cell(1, 2), cell(2, -1)] },
  // Le bloc suit toujours un titre de section de niveau 2.
  decorators: [
    (Story) => (
      <section>
        <h2 className="sr-only">Détail par question</h2>
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof ComparisonQuestion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SansMentionDAccord: Story = { name: 'Sans mention d’accord' };
export const AvecMentionDAccord: Story = { name: 'Avec mention d’accord', args: { cells: [cell(1, 2, { agreement: 'close' }), cell(2, -1, { agreement: 'intermediate' })] } };
export const PositionInconnue: Story = { name: 'Trois candidats, une position inconnue', args: { cells: [cell(1, 2), cell(2, null), cell(3, -2)] } };
export const Etroit320: Story = { name: 'Étroit 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
export const AvecExplication: Story = {
  name: 'Avec explication',
  decorators: [
    (Story) => (
      <ExplanationsProvider questions={['avec-situation']} load={async () => FILE}>
        <Story />
      </ExplanationsProvider>
    ),
  ],
};
