import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ExemplarityPanel } from './ExemplarityPanel';
import { candidat, CONDAMNATION, PROCEDURE, REQUIREMENTS, SOUTIEN } from './fixtures';

const noop = () => {};

const meta = {
  title: 'UI/ExemplarityPanel',
  component: ExemplarityPanel,
  args: { mode: 'sheet', candidates: [candidat('A')], requirements: [], blockUnanswered: true, onAnswerBlock: noop },
} satisfies Meta<typeof ExemplarityPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Rubrique complète : les candidats avec des faits sont dépliés pour montrer (et vérifier) leur contenu. */
const openAll: Story['play'] = ({ canvasElement }) => {
  for (const d of canvasElement.querySelectorAll('details')) d.open = true;
};
const all = [CONDAMNATION, PROCEDURE, SOUTIEN];
const matches = [[CONDAMNATION.id, PROCEDURE.id], []];
const resultats = { mode: 'results', candidates: [candidat('A', all, matches), candidat('B', [], [[], []]), candidat('C', [PROCEDURE], [[PROCEDURE.id], []])], requirements: REQUIREMENTS, blockUnanswered: false } as const;

export const SansFait: Story = { name: 'Fiche, aucun fait' };
export const Definitive: Story = { name: 'Fiche, condamnation définitive', args: { candidates: [candidat('A', [CONDAMNATION])] } };
export const Procedure: Story = { name: 'Fiche, procédure en cours', args: { candidates: [candidat('A', [PROCEDURE])] } };
export const Soutien: Story = { name: 'Fiche, soutien', args: { candidates: [candidat('A', [SOUTIEN])] } };
export const Exigences: Story = { name: 'Fiche, exigences avec et sans correspondance', args: { candidates: [candidat('A', all, matches)], requirements: REQUIREMENTS, blockUnanswered: false } };
export const Resultats: Story = { name: 'Résultats, candidats dépliés', args: resultats, play: openAll };
export const NonRepondu: Story = { name: 'Résultats, bloc non répondu', args: { ...resultats, candidates: [candidat('A', all), candidat('B')], requirements: [], blockUnanswered: true } };
export const AncienLien: Story = { name: 'Lien d’une version antérieure', args: { ...resultats, currentFacts: true, onAnswerBlock: undefined } };
export const Etroit320: Story = { name: 'Étroit 320 px', args: resultats, play: openAll, globals: { viewport: { value: 'mobile320', isRotated: false } } };
export const Sombre: Story = { name: 'Thème sombre', args: resultats, play: openAll, globals: { theme: 'sombre' } };
