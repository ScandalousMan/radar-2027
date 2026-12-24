import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { placeSheet } from '@/lib/results/place';
import { fakePlaceView } from '../CandidatePlace/fixtures';
import { PlaceSheet } from './PlaceSheet';

const long = 'Marie-Antoinette de La Rochefoucauld-Montmorency';
const causes = ['opposed-answers', 'secondary-questions', 'unknown-positions'] as const;
const view = fakePlaceView({ 1: { gapCauses: fakePlaceView().axes.map((_, i) => causes[i % 3]!) }, 2: { name: long, withdrawn: true } }, 7, ['t4']);
const mobile320 = { viewport: { value: 'mobile320', isRotated: false } };

const meta = {
  title: 'UI/PlaceSheet',
  component: PlaceSheet,
  args: { sheet: placeSheet(view, 'k3', [], 't1'), slot: 3, anchor: { x: 120, y: 200 }, onClose: () => {} },
  decorators: [
    (Story) => (
      <div className="relative h-(--place-scene-height) rounded-lg border border-border">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlaceSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Colonne: Story = { name: 'Sujet du point, puis sujets clés' };
export const AGauche: Story = { name: 'Point à droite du cadre', args: { anchor: { x: 600, y: 400 } } };
export const UnSujet: Story = { name: 'Un sujet choisi', args: { sheet: placeSheet(view, 'k3', ['t2'], null) } };
export const Avertissements: Story = { name: 'Les trois avertissements', args: { sheet: placeSheet(view, 'k1', ['t0', 't1', 't2'], null), slot: 1 } };
export const NonClasse: Story = { name: 'Non classé, non affiché', args: { sheet: placeSheet(view, 'k8', ['t2', 't12'], null), slot: null } };
export const Inconnues: Story = { name: 'Positions inconnues', args: { sheet: placeSheet(view, 'k5', ['t2', 't4'], null), slot: null, anchor: null } };
export const NomLong: Story = { name: 'Nom long, retiré', args: { sheet: placeSheet(view, 'k2', ['t0', 't3'], null), slot: 2 } };
export const DansLaPage: Story = { name: 'Sans cadre', args: { sheet: placeSheet(view, 'k3', ['t2', 't12'], null), anchor: null, inline: true }, decorators: [(Story) => <Story />] };
export const Etroite320: Story = { name: 'En bas du cadre, 320 px', args: { sheet: placeSheet(view, 'k2', ['t0', 't3'], null), slot: 2 }, globals: mobile320 };
export const Sombre: Story = { name: 'Thème sombre', args: { sheet: placeSheet(view, 'k1', ['t0', 't1', 't2'], null), slot: 1 }, globals: { theme: 'sombre' } };
