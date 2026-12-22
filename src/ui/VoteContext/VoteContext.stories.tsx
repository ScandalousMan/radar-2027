import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { VOTE_FIXTURE } from './fixture';
import { VoteContext } from './VoteContext';

const meta = {
  title: 'UI/VoteContext',
  component: VoteContext,
  args: { vote: VOTE_FIXTURE, date: '2 avril 2025' },
} satisfies Meta<typeof VoteContext>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contre: Story = {};
export const Pour: Story = { args: { vote: { ...VOTE_FIXTURE, sense: 'pour', group: { ...VOTE_FIXTURE.group, pour: 40, contre: 0, abstention: 0 } } } };
export const Abstention: Story = { args: { vote: { ...VOTE_FIXTURE, sense: 'abstention', group: { ...VOTE_FIXTURE.group, pour: 1, contre: 1, abstention: 1 } } } };
export const MiseAuPoint: Story = { name: 'Mise au point', args: { vote: { ...VOTE_FIXTURE, corrected: true } } };
export const Etroit320: Story = { name: 'Étroit 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };
