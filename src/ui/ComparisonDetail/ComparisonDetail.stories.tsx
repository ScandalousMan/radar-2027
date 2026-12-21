import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ComparisonDetail, type ComparisonDetailCell } from './ComparisonDetail';

const cell = (i: 1 | 2 | 3, position: ComparisonDetailCell['position']): ComparisonDetailCell => ({
  candidateId: `c${i}`,
  name: `Candidate ou candidat ${i}`,
  slot: i,
  position,
  agreement: position === null ? null : 'close',
  evidence: position === null ? null : 'programme',
  quote: 'Citation fictive de démonstration.',
  source: { title: 'Source fictive', url: 'https://exemple.invalid/source', date: '12 mars 2026' },
  detailState: 'ready',
  reportHref: 'https://exemple.invalid/signalement',
  reportEmailHref: 'mailto:contact@exemple.invalid',
});
const group = (cells: ComparisonDetailCell[]) => ({ key: 't1', label: 'Thème 1', questions: [{ questionId: 'q1', text: 'Énoncé fictif soumis à l’accord.', answer: 1 as const, cells }] });

const meta = { title: 'UI/ComparisonDetail', component: ComparisonDetail, args: { groups: [group([cell(1, 2), cell(2, -1)])] } } satisfies Meta<typeof ComparisonDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ferme: Story = { name: 'Thème fermé' };
export const TroisDontInconnue: Story = { name: 'Trois candidats, une position inconnue', args: { groups: [group([cell(1, 2), cell(2, null), cell(3, -2)])] } };
export const Etroit320: Story = { name: 'Étroit 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };
