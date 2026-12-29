import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { within } from 'storybook/test';
import { GlossaryProvider } from '@/lib/glossary/GlossaryProvider';
import { expectHighlighted, expectSplitAcrossLines } from '../DefinedTerm/story-checks';
import { VOTE_FIXTURE } from '../VoteContext/fixture';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { FILE } from '../QuestionExplanation/fixture';
import { QuestionDetail } from './QuestionDetail';

const meta = {
  title: 'UI/QuestionDetail',
  component: QuestionDetail,
  args: {
    questionId: 'avec-situation',
    text: 'Il faut augmenter le salaire minimum de façon importante d’ici 2030.',
    themes: ['Économie', 'Travail'],
    answer: 2,
    position: 2,
    agreement: 'identical',
    evidence: 'programme',
    quote: 'Nous porterons le salaire minimum à un niveau nettement supérieur.',
    source: { title: 'Programme présidentiel 2027', date: '14 mars 2026', url: 'https://exemple.invalid/programme' },
    detailState: 'ready',
    reportHref: 'https://github.com/ScandalousMan/radar-2027/issues/new?template=signalement-position.yml',
    reportEmailHref: 'mailto:contact@exemple.fr?subject=%5BSignalement%5D',
  },
} satisfies Meta<typeof QuestionDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Identique: Story = {};
export const Proche: Story = { args: { position: 1, agreement: 'close', evidence: 'livre_plateforme' } };
export const Intermediaire: Story = { name: 'Intermédiaire', args: { position: 0, agreement: 'intermediate', evidence: 'declaration_vote' } };
export const Eloigne: Story = { name: 'Éloigné', args: { position: -1, agreement: 'distant' } };
export const Oppose: Story = { name: 'Opposé', args: { position: -2, agreement: 'opposite' } };
export const Inconnue: Story = { name: 'Position inconnue', args: { position: null, agreement: null, evidence: null } };
export const Passee: Story = { name: 'Question passée', args: { answer: 'skipped', agreement: null } };
export const CitationAbsente: Story = { name: 'Citation absente', args: { quote: null } };
export const Chargement: Story = { name: 'Détail en chargement', args: { detailState: 'loading' } };
export const Erreur: Story = { name: 'Détail en erreur', args: { detailState: 'error' } };
export const SansSignalement: Story = { name: 'Sans lien de signalement', args: { reportHref: undefined, reportEmailHref: undefined } };
export const TireeDUnVote: Story = {
  name: 'Position tirée d’un vote',
  args: {
    position: -1,
    agreement: 'opposite',
    evidence: 'declaration_vote',
    quote: 'Mme Exemple, M. Fictif, Mme Modèle',
    source: { title: 'Scrutin n° 1234 (fictif)', date: '2 avril 2025', url: 'https://exemple.invalid/scrutins/1234', vote: VOTE_FIXTURE },
  },
};
export const Etroit320: Story = { name: 'Étroit 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };

export const AvecExplication: Story = {
  name: 'Avec explication',
  decorators: [
    (Story) => (
      <ExplanationsProvider questions={['avec-situation']} load={async () => FILE}>
        <Story />
      </ExplanationsProvider>
    ),
  ],
};

const TERM = 'prestations sociales non contributives';

/** Énoncé avec un terme défini, sur le fond `surface` de la carte (016, FR-009a). */
export const AvecTermeDefini: Story = {
  name: 'Avec terme défini, 320 px',
  globals: { viewport: { value: 'mobile320', isRotated: false } },
  args: { text: `Il faut réserver les ${TERM} aux personnes qui résident en France depuis cinq ans.` },
  decorators: [
    (Story) => (
      <GlossaryProvider
        glossary={{
          updatedAt: '2026-12-27',
          terms: [
            {
              id: 'prestations-sociales-non-contributives',
              label: TERM,
              forms: [TERM],
              definition: 'Aides versées sans condition de cotisation préalable (définition fictive, pour la mise en page).',
              sources: [{ url: 'https://www.vie-publique.fr/', title: 'Prestations sociales', publisher: 'Vie-publique.fr' }],
            },
          ],
        }}
      >
        <Story />
      </GlossaryProvider>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const term = canvas.getByRole('button', { name: TERM });
    await expectHighlighted(term);
    await expectSplitAcrossLines(term, canvas.getByRole('heading', { level: 4 }));
  },
};
