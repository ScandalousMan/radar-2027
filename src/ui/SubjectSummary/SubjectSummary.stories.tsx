import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import fr from '@/i18n/messages/fr.json';
import { SubjectSummary, type SubjectSummaryProps, type SummaryRowView } from './SubjectSummary';

const L = fr.ui.subjectSummary;
const row = (i: number, percent: number | null, count = 5, extra: Partial<SummaryRowView> = {}): SummaryRowView => ({ subjectId: `t${i}`, label: `Sujet ${i}`, percent, count, hasQuestions: true, ...extra });

function Stateful(props: SubjectSummaryProps) {
  const [expanded, setExpanded] = useState(props.expanded);
  return <SubjectSummary {...props} expanded={expanded} onExpandedChange={setExpanded} />;
}

const meta = {
  title: 'UI/SubjectSummary',
  component: SubjectSummary,
  args: {
    name: 'Candidate ou candidat 1',
    priorities: [row(1, 81), row(2, 44), row(3, 62)],
    most: [row(4, 92), row(5, 85, 4), row(6, 80, 3)],
    least: [row(7, 12), row(8, 25, 6), row(9, 31, 2)],
    flat: null,
    expanded: false,
    onExpandedChange: fn(),
    onOpenSubject: fn(),
  },
  render: (args) => <Stateful {...args} />,
  // Le résumé suit le nom du candidat, titre de niveau 3 dans les listes.
  decorators: [
    (Story) => (
      <section className="max-w-content">
        <h2 className="sr-only">Classement</h2>
        <h3 className="font-medium">Candidate ou candidat 1</h3>
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof SubjectSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

const etroit = { viewport: { value: 'mobile320', isRotated: false } };

export const Classe: Story = { name: 'Classé' };
export const NonClasse: Story = { name: 'Non classé', args: { priorities: [row(1, null, 1), row(2, 50, 2), row(3, null, 0)], most: [row(4, 75, 2)], least: [row(7, 25, 2)] } };
export const SujetCleSansDonnees: Story = { name: 'Sujet clé sans données', args: { priorities: [row(1, 81), row(2, null, 1), row(3, null, 0, { hasQuestions: false })] } };
export const ListeBasseAbsente: Story = { name: 'Liste basse absente', args: { least: [] } };
export const MemePourcentage: Story = { name: 'Tous au même pourcentage', args: { most: [], least: [], flat: { percent: 50, count: 14 } } };
export const LibellesLongs: Story = {
  name: 'Libellés longs',
  args: {
    priorities: [row(1, 81, 5, { label: 'Institutions, démocratie et vie publique' }), row(2, null, 1, { label: 'Agriculture, alimentation et ruralité' })],
    most: [row(4, 100, 12, { label: 'Anticonstitutionnellementtrèslongmotsansespace' })],
  },
};
export const Etroit320: Story = {
  name: '320 px, fermé puis ouvert',
  globals: etroit,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(L.priorities)).toBeVisible();
    await expect(canvas.getByText(L.most)).not.toBeVisible();
    await userEvent.click(canvas.getByRole('button', { expanded: false }));
    await expect(canvas.getByText(L.most)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { expanded: true }));
    await expect(canvas.getByText(L.most)).not.toBeVisible();
  },
};
export const Etroit320Ouvert: Story = { name: '320 px, ouvert', args: { expanded: true }, globals: etroit };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
export const Sombre320Ouvert: Story = { name: 'Thème sombre, 320 px, ouvert', args: { expanded: true }, globals: { ...etroit, theme: 'sombre' } };
