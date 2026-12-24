import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { crossView } from '@/lib/results/place';
import { fakePlaceView } from '../CandidatePlace/fixtures';
import { PositionTable } from './PositionTable';

const view = fakePlaceView();
const mobile320 = { viewport: { value: 'mobile320', isRotated: false } };

const meta = {
  title: 'UI/PositionTable',
  component: PositionTable,
  args: { view, cross: crossView(view, ['t2', 't12']), defaultOpen: true },
} satisfies Meta<typeof PositionTable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DeuxSujets: Story = { name: 'Deux sujets, non classé compris' };
export const UnSujet: Story = { name: 'Un sujet, classés seulement', args: { cross: crossView(view, ['t2']) } };
export const TroisSujets: Story = { name: 'Trois sujets', args: { cross: crossView(view, ['t2', 't12', 't17']) } };
export const Ouvrable: Story = { name: 'Lignes qui ouvrent la fiche', args: { onOpen: () => {} } };
export const Replie: Story = { name: 'Replié', args: { defaultOpen: false } };
export const Etroit320: Story = { name: 'Blocs, 320 px', args: { cross: crossView(view, ['t0', 't3', 't17']), onOpen: () => {} }, globals: mobile320 };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
