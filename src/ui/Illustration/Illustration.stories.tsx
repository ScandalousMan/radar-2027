import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ILLUSTRATION_NAMES } from '@/core/dataset';
import { Illustration } from './Illustration';

const meta = {
  title: 'UI/Illustration',
  component: Illustration,
  args: { name: 'centrale-nucleaire' },
} satisfies Meta<typeof Illustration>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Objet: Story = {};

export const Bibliotheque: Story = {
  name: 'Toute la bibliothèque',
  render: () => (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {ILLUSTRATION_NAMES.map((name) => (
        <li key={name} className="flex flex-col items-center gap-2 rounded-md border border-border bg-surface p-3 text-center text-sm">
          <Illustration name={name} className="size-16" />
          <Illustration name={name} className="size-6" />
          {name}
        </li>
      ))}
    </ul>
  ),
};
export const BibliothequeSombre: Story = { ...Bibliotheque, name: 'Toute la bibliothèque, thème sombre', globals: { theme: 'sombre' } };
