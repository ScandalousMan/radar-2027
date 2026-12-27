import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import fr from '@/i18n/messages/fr.json';
import { LikertChoice, type LikertChoiceProps } from './LikertChoice';

function Controlled(props: LikertChoiceProps) {
  const [value, setValue] = useState(props.value);
  return (
    <LikertChoice
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

const meta = {
  title: 'UI/LikertChoice',
  component: LikertChoice,
  render: (args) => <Controlled {...args} />,
  args: {
    name: 'q1',
    value: null,
    legend: 'L’État doit construire davantage de logements sociaux.',
    disabled: false,
    onChange: fn(),
    onCommit: fn(),
  },
  argTypes: {
    value: { control: 'select', options: [null, -2, -1, 0, 1, 2, 'skipped'] },
  },
} satisfies Meta<typeof LikertChoice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SansReponse: Story = { name: 'Sans réponse' };

export const PasDuToutDaccord: Story = { name: 'Pas du tout d’accord (−2)', args: { value: -2 } };
export const PlutotPasDaccord: Story = { name: 'Plutôt pas d’accord (−1)', args: { value: -1 } };
export const Neutre: Story = { name: 'Neutre (0)', args: { value: 0 } };
export const PlutotDaccord: Story = { name: 'Plutôt d’accord (+1)', args: { value: 1 } };
export const ToutAFaitDaccord: Story = { name: 'Tout à fait d’accord (+2)', args: { value: 2 } };

export const Passee: Story = { name: 'Passée', args: { value: 'skipped' } };

export const Desactive: Story = { name: 'Désactivé', args: { value: 1, disabled: true } };

export const Etroit320: Story = {
  name: 'Étroit 320 px',
  globals: { viewport: { value: 'mobile320', isRotated: false } },
  args: { value: 1 },
  // 016 (FR-004) : « Neutre » seul au milieu, « Sans avis » sur l'action qui passe, sans débordement.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: fr.ui.likert.neutral })).toBeInTheDocument();
    await expect(canvas.getByText(fr.ui.likert.skip)).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
};

export const Commit: Story = {
  name: 'Commit (clic, Entrée ; flèches sans commit)',
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Plutôt d’accord' }));
    await expect(args.onCommit).toHaveBeenCalledWith(1);
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onCommit).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Enter}');
    await expect(args.onCommit).toHaveBeenLastCalledWith(2);
  },
};
