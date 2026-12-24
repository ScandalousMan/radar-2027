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

// Vues croisées, avec le vrai moteur.
const sombre = { theme: 'sombre' };
const crossed = (...subjects: string[]) => ({ ...column, subjects });
export const UnSujet: Story = { name: 'Un sujet', args: crossed('t2') };
export const UnSujetInconnu: Story = { name: 'Un sujet, un affiché à position inconnue', args: crossed('t6') };
export const UnSujetSombre: Story = { name: 'Un sujet, thème sombre', args: crossed('t2'), globals: sombre };
export const UnSujetDixSept: Story = { name: 'Un sujet, 17 lignes, 320 px', args: { ...crossed('t0'), view: fakePlaceView({ 1: { name: 'Marie-Antoinette de La Rochefoucauld-Montmorency' } }, 17) }, globals: mobile320 };
export const DeuxSujets: Story = { name: 'Deux sujets', args: crossed('t2', 't12') };
export const DeuxSujetsSombre: Story = { name: 'Deux sujets, thème sombre', args: crossed('t2', 't12'), globals: sombre };
export const DeuxSujetsEtroit: Story = { name: 'Deux sujets, 320 px', args: { ...crossed('t0', 't3'), toggles: ['k5'] }, globals: mobile320 };
export const DeuxSujetsDixSept: Story = { name: 'Deux sujets, 17 classés', args: { ...crossed('t2', 't12'), view: fakePlaceView({}, 17) } };
export const TroisSujets: Story = { name: 'Trois sujets', args: crossed('t2', 't12', 't17') };
export const TroisSujetsSombre: Story = { name: 'Trois sujets, thème sombre', args: crossed('t2', 't12', 't17'), globals: sombre };
export const TroisSujetsEtroit: Story = { name: 'Trois sujets, 320 px', args: crossed('t0', 't3', 't17'), globals: mobile320 };
export const SujetBloque: Story = { name: 'Sujets non croisables', args: { ...crossed('t2'), view: fakePlaceView({}, 7, ['t4', 't9']) } };
const unplaced = { positions: fakePlaceView().axes.map(() => null) };
const nobody = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, unplaced]));
export const AucunPlace: Story = { name: 'Un sujet, toutes positions inconnues', args: { ...crossed('t2'), view: fakePlaceView(nobody) } };
export const AucunPlaceDeux: Story = { name: 'Deux sujets, aucun candidat placé', args: { ...crossed('t2', 't12'), view: fakePlaceView(nobody) } };

// Sans scène : les mêmes vues, en radar et en tableaux.
const without = { loadScene: () => Promise.reject(new Error('indisponible')) };
export const SansSceneUn: Story = { name: 'Sans scène, un sujet', args: { ...crossed('t2'), ...without } };
export const SansSceneDeux: Story = { name: 'Sans scène, deux sujets', args: { ...crossed('t2', 't12'), ...without } };
export const SansSceneTrois: Story = { name: 'Sans scène, trois sujets', args: { ...crossed('t2', 't12', 't17'), ...without } };
export const SansSceneEtroit: Story = { name: 'Sans scène, colonne, 320 px', args: { ...column, ...without }, globals: mobile320 };
export const SansSceneUnEtroit: Story = { name: 'Sans scène, un sujet, 320 px', args: { ...crossed('t0'), ...without }, globals: mobile320 };
export const SansSceneDeuxEtroit: Story = { name: 'Sans scène, deux sujets, 320 px', args: { ...crossed('t0', 't3'), ...without }, globals: mobile320 };
export const SansSceneTroisEtroit: Story = { name: 'Sans scène, trois sujets, 320 px', args: { ...crossed('t0', 't3', 't17'), ...without }, globals: mobile320 };
