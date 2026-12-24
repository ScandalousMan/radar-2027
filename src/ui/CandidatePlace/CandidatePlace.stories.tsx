import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fakePlaceView, LivePlace } from './fixtures';

const meta = {
  title: 'UI/CandidatePlace',
  component: LivePlace,
  args: { view: fakePlaceView(), overview: 'top' },
} satisfies Meta<typeof LivePlace>;

export default meta;
type Story = StoryObj<typeof meta>;

const mobile320 = { viewport: { value: 'mobile320', isRotated: false } };
const almostEmpty = { agreements: fakePlaceView().axes.map((_, i) => (i < 2 ? 60 : null)) };

export const Trois: Story = { name: 'Trois affichés (défaut)' };
export const Un: Story = { name: 'Un seul, non retirable', args: { toggles: ['k2', 'k3'] } };
export const Deux: Story = { name: 'Deux affichés', args: { toggles: ['k2'] } };
export const Limite: Story = { name: 'Quatre affichés, limite atteinte', args: { toggles: ['k5'] } };
export const RadarImpossible: Story = { name: 'Radar impossible : tableau déplié', args: { view: fakePlaceView({ 4: almostEmpty }), toggles: ['k4', 'k1', 'k2', 'k3'] } };
export const Retire: Story = { name: 'Candidat retiré depuis', args: { view: fakePlaceView({ 2: { withdrawn: true } }) } };
export const NomsLongs: Story = {
  name: 'Noms longs',
  args: { view: fakePlaceView({ 1: { name: 'Marie-Antoinette de La Rochefoucauld-Montmorency' }, 2: { name: 'Jean-Christophe Vandenbroucke-Saint-Hilaire' } }) },
};
export const Etroit320: Story = { name: 'Étroit 320 px', args: { ...NomsLongs.args, toggles: ['k5'] }, globals: mobile320 };
export const Sombre: Story = { name: 'Thème sombre', args: { toggles: ['k5'] }, globals: { theme: 'sombre' } };

// Colonne, avec le vrai moteur. Le radar la précède le temps du chargement.
const column = { overview: 'column' as const };
export const Colonne: Story = { args: column };
export const ColonneQuatre: Story = { name: 'Colonne, quatre affichés', args: { ...column, toggles: ['k5'] } };
export const ColonneSombre: Story = { name: 'Colonne, thème sombre', args: { ...column, toggles: ['k5'] }, globals: { theme: 'sombre' } };
export const ColonneSeul: Story = { name: 'Colonne, un seul classé', args: { ...column, view: fakePlaceView({}, 1) } };
export const ColonneDixSept: Story = { name: 'Colonne, 17 classés', args: { ...column, view: fakePlaceView({}, 17) } };
export const ColonneNomsLongs: Story = { name: 'Colonne, noms longs', args: { ...column, view: NomsLongs.args!.view } };
export const ColonneEtroite: Story = { name: 'Colonne, 320 px', args: { ...column, toggles: ['k5'] }, globals: mobile320 };
export const SceneEnChargement: Story = { name: 'Scène en chargement : radar', args: { ...column, loadScene: () => new Promise(() => {}) } };
export const SceneImpossible: Story = { name: 'Scène impossible : radar, sans choix de vue', args: { ...column, loadScene: () => Promise.reject(new Error('indisponible')) } };
