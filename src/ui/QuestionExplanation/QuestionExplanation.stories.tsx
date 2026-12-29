import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { Explanations } from '@/core/dataset';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import fr from '@/i18n/messages/fr.json';
import { FILE, STATEMENT } from './fixture';
import { QuestionExplanation } from './QuestionExplanation';

const L = fr.ui.explanation;
const QUESTIONS = FILE.explanations.map((e) => e.question);

// Toutes les données sont fictives (fixture.ts).
const meta = {
  title: 'UI/QuestionExplanation',
  component: QuestionExplanation,
  args: { questionId: 'avec-infographie', statement: STATEMENT },
  parameters: { load: async () => FILE },
  decorators: [
    (Story, { parameters }) => (
      <ExplanationsProvider questions={QUESTIONS} load={parameters.load as () => Promise<Explanations>}>
        <Story />
      </ExplanationsProvider>
    ),
  ],
} satisfies Meta<typeof QuestionExplanation>;

export default meta;
type Story = StoryObj<typeof meta>;
type Play = NonNullable<Story['play']>;

/** Le contenu est un module chargé à l'ouverture : la première story le compile. */
const CHARGEMENT = { timeout: 10_000 };
const etroit = { viewport: { value: 'mobile320', isRotated: false } };
const body = (canvasElement: HTMLElement) => within(canvasElement.ownerDocument.body);

const ouvrir: Play = async ({ canvasElement }) => {
  await userEvent.click(within(canvasElement).getByRole('button', { name: L.open }));
  await expect(body(canvasElement).getByRole('heading', { level: 2, name: STATEMENT })).toHaveFocus();
};
const ouvrirPrete: Play = async (context) => {
  await ouvrir(context);
  await expect(await body(context.canvasElement).findByRole('heading', { level: 3, name: L.openPoints }, CHARGEMENT)).toBeInTheDocument();
  const region = body(context.canvasElement).getByRole('region', { name: STATEMENT });
  await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
};
const ouvrirSources: Play = async (context) => {
  await ouvrirPrete(context);
  const sources = body(context.canvasElement).getByText(L.sources);
  await userEvent.click(sources);
  sources.scrollIntoView();
  // Seul le contenu défile, jamais la boîte : la croix et le pied restent visibles.
  const dialog = body(context.canvasElement).getByRole('dialog', { name: STATEMENT });
  await expect(dialog.scrollHeight).toBeLessThanOrEqual(dialog.clientHeight);
  const region = body(context.canvasElement).getByRole('region', { name: STATEMENT });
  await expect(region.scrollWidth).toBeLessThanOrEqual(region.clientWidth);
};

export const Fermee: Story = { name: 'Fermée' };
export const AvecInfographie: Story = { name: 'Avec infographie', play: ouvrirPrete };
export const AvecSituation: Story = { name: 'Avec situation', args: { questionId: 'avec-situation' }, play: ouvrirPrete };
export const SansRappel: Story = { name: 'Sans rappel de passer', args: { questionId: 'sans-rappel' }, play: ouvrirPrete };
export const Chargement: Story = { parameters: { load: () => new Promise(() => {}) }, play: ouvrir };
export const Erreur: Story = {
  parameters: { load: () => Promise.reject(new TypeError('réseau')) },
  play: async (context) => {
    await ouvrir(context);
    await expect(await body(context.canvasElement).findByRole('button', { name: fr.questionnaire.retry }, CHARGEMENT)).toBeVisible();
  },
};
export const SourcesOuvertes: Story = { name: 'Sources ouvertes', play: ouvrirSources };
export const DepuisLesResultats: Story = { name: 'Depuis les résultats', args: { place: 'results' }, play: ouvrirPrete };
export const Etroit320: Story = { name: 'Étroit 320 px', globals: etroit, play: ouvrirPrete };
export const SourcesOuvertes320: Story = { name: 'Sources ouvertes, 320 px', globals: etroit, play: ouvrirSources };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' }, play: ouvrirPrete };
export const Sombre320: Story = { name: 'Sources ouvertes, thème sombre, 320 px', globals: { ...etroit, theme: 'sombre' }, play: ouvrirSources };
