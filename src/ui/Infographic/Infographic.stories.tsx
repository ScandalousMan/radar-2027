import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import * as F from './fixture';
import { Infographic } from './Infographic';

// Toutes les données sont fictives (fixture.ts) : la ligne de source le dit aussi.
const meta = {
  title: 'UI/Infographic',
  component: Infographic,
  args: { infographic: F.FLUX, sources: F.SOURCES },
  decorators: [
    (Story) => (
      <div className="max-w-content rounded-lg bg-surface">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Infographic>;

export default meta;
type Story = StoryObj<typeof meta>;

const etroit = { viewport: { value: 'mobile320', isRotated: false } };
const Toutes: Story = {
  render: ({ sources }) => (
    <div className="flex flex-col gap-6">
      {Object.entries(F.ALL).map(([name, infographic]) => (
        <Infographic key={name} infographic={infographic} sources={sources} />
      ))}
    </div>
  ),
};

export const Flux: Story = {};
export const Parcours: Story = { args: { infographic: F.PARCOURS } };
export const Mecanisme: Story = { name: 'Mécanisme', args: { infographic: F.MECANISME } };
export const AvantApres: Story = { name: 'Avant et après', args: { infographic: F.AVANT_APRES } };
export const Quantites: Story = { name: 'Quantités', args: { infographic: F.QUANTITES } };
export const SeptPays: Story = { name: 'Quantités, sept pays', args: { infographic: F.SEPT_PAYS } };
export const PaysSansDonnee: Story = { name: 'Quantités, pays sans donnée', args: { infographic: F.PAYS_SANS_DONNEE } };
export const Evolution: Story = { name: 'Évolution', args: { infographic: F.EVOLUTION } };
export const DeuxFormes: Story = { name: 'Deux formes', args: { infographic: F.DEUX_FORMES } };
export const OptionsOuvertes: Story = { name: 'Options ouvertes', args: { infographic: F.OPTIONS } };
export const Etroit320: Story = { ...Toutes, name: 'Toutes, 320 px', globals: etroit };
export const Sombre: Story = { ...Toutes, name: 'Toutes, thème sombre', globals: { theme: 'sombre' } };
export const Sombre320: Story = { ...Toutes, name: 'Toutes, thème sombre, 320 px', globals: { ...etroit, theme: 'sombre' } };
