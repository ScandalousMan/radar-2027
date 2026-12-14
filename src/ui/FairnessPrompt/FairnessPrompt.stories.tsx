import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { FairnessPrompt } from './FairnessPrompt';

const meta = {
  title: 'UI/FairnessPrompt',
  component: FairnessPrompt,
  args: {
    onVerdict: fn(),
    mailtoHref: (verdict) => `mailto:contact@exemple.invalid?subject=${verdict}`,
  },
} satisfies Meta<typeof FairnessPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Question: Story = {};
export const Choix: Story = {
  name: 'Choix au clic',
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'En partie' }));
    await expect(args.onVerdict).toHaveBeenCalledWith('en-partie');
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
};
export const MerciOui: Story = { name: 'Merci (oui)', args: { defaultVerdict: 'oui' } };
export const MerciEnPartie: Story = { name: 'Merci (en partie)', args: { defaultVerdict: 'en-partie' } };
export const MerciNon: Story = { name: 'Merci (non)', args: { defaultVerdict: 'non' } };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
export const SombreMerci: Story = { name: 'Thème sombre, merci', args: { defaultVerdict: 'oui' }, globals: { theme: 'sombre' } };
export const Etroit320: Story = { name: 'Étroit 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };
