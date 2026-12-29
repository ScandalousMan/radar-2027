import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { GlossaryProvider } from '@/lib/glossary/GlossaryProvider';
import fr from '@/i18n/messages/fr.json';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { FILE } from '@/ui/QuestionExplanation/fixture';
import { QuestionCard, type QuestionCardProps } from './QuestionCard';
import { expectHighlighted } from '@/ui/DefinedTerm/story-checks';

function Controlled(props: QuestionCardProps) {
  const [value, setValue] = useState(props.value);
  return (
    <QuestionCard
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
  title: 'UI/QuestionCard',
  component: QuestionCard,
  render: (args) => <Controlled {...args} />,
  args: {
    questionId: 'avec-situation',
    position: 0,
    total: 25,
    statement: 'L’État doit construire davantage de logements sociaux, y compris dans les communes qui n’en veulent pas.',
    themes: [{ id: 'logement', label: 'Logement', priority: false }],
    value: null,
    disabled: false,
    onChange: fn(),
    onCommit: fn(),
  },
} satisfies Meta<typeof QuestionCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SansReponse: Story = { name: 'Sans réponse' };
export const MoinsDeux: Story = { name: 'Réponse −2', args: { value: -2 } };
export const MoinsUn: Story = { name: 'Réponse −1', args: { value: -1 } };
export const Zero: Story = { name: 'Réponse 0', args: { value: 0 } };
export const PlusUn: Story = { name: 'Réponse +1', args: { value: 1 } };
export const PlusDeux: Story = { name: 'Réponse +2', args: { value: 2 } };
export const Passee: Story = { name: 'Passée', args: { value: 'skipped' } };
export const DeuxThemesDontUnCle: Story = {
  name: 'Deux sujets dont un clé',
  args: {
    themes: [
      { id: 'sante', label: 'Santé', priority: true },
      { id: 'logement', label: 'Logement', priority: false },
    ],
  },
};
export const AvecAide: Story = {
  name: 'Avec aide',
  args: { hint: fr.questionnaire.questions.hint },
};
export const Desactivee: Story = { name: 'Désactivée', args: { value: 1, disabled: true } };
export const Etroit320: Story = {
  name: 'Étroit 320 px',
  globals: { viewport: { value: 'mobile320', isRotated: false } },
  args: {
    value: 'skipped',
    themes: [
      { id: 'ecologie', label: 'Transition écologique et énergie', priority: true },
      { id: 'economie', label: 'Économie et emploi', priority: false },
    ],
  },
};
/** Première question à 320 px : l'aide (016, FR-005) et les deux libellés tiennent sans débordement. */
export const AvecAideEtroit: Story = {
  name: 'Avec aide, 320 px',
  globals: { viewport: { value: 'mobile320', isRotated: false } },
  args: { hint: fr.questionnaire.questions.hint },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('radio', { name: fr.ui.likert.neutral })).toBeInTheDocument();
    await expect(canvas.getByText(fr.ui.likert.skip)).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
};

/** Lien « En savoir plus » (018), entre l'énoncé et l'aide. */
export const AvecExplication: Story = {
  name: 'Avec explication',
  args: { hint: fr.questionnaire.questions.hint },
  decorators: [
    (Story) => (
      <ExplanationsProvider questions={['avec-situation']} load={async () => FILE}>
        <Story />
      </ExplanationsProvider>
    ),
  ],
};
export const AvecExplicationEtroit: Story = { ...AvecExplication, name: 'Avec explication, 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };

const GLOSSARY = {
  updatedAt: '2026-11-22',
  terms: [
    {
      id: 'aide-medicale-etat',
      label: "aide médicale de l'État",
      forms: ["aide médicale de l'État", 'AME'],
      definition:
        'Dispositif qui prend en charge les frais de santé des étrangers en situation irrégulière résidant en France depuis plus de trois mois, sous conditions de ressources.',
      sources: [{ url: 'https://www.service-public.fr/particuliers/vosdroits/F3079', title: 'Aide médicale de l’État (AME)', publisher: 'Service-Public.fr' }],
    },
  ],
};

const withGlossary: Decorator = (Story) => (
  <GlossaryProvider glossary={GLOSSARY}>
    <Story />
  </GlossaryProvider>
);

const openTerm: Story['play'] = async ({ canvasElement }) => {
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'aide médicale de l’État' }));
  await expect(within(canvasElement.ownerDocument.body).getByRole('dialog')).toBeVisible();
};

const termStatement = 'Il faut supprimer l’aide médicale de l’État et la remplacer par une aide limitée aux soins urgents.';

export const AvecTermeDefini: Story = {
  name: 'Avec terme défini',
  decorators: [withGlossary],
  args: { statement: termStatement },
  play: async ({ canvasElement }) => {
    await expectHighlighted(within(canvasElement).getByRole('button', { name: 'aide médicale de l’État' }));
  },
};
export const AvecTermeDefiniOuvert: Story = {
  name: 'Avec terme défini, bulle ouverte',
  decorators: [withGlossary],
  args: { statement: termStatement },
  play: openTerm,
};
export const AvecTermeDefiniEtroit: Story = {
  name: 'Avec terme défini, 320 px',
  decorators: [withGlossary],
  globals: { viewport: { value: 'mobile320', isRotated: false } },
  args: { statement: termStatement },
  play: openTerm,
};
