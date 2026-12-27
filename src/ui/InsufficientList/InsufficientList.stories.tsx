import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { InsufficientList, type InsufficientRowView } from './InsufficientList';

const subject = (i: number, percent: number | null) => ({ subjectId: `t${i}`, label: `Sujet ${i}`, percent, count: percent === null ? 1 : 2, hasQuestions: true });
const summary = { priorities: [subject(1, null), subject(2, 50), subject(3, null)], most: [subject(4, 75), subject(5, 62)], least: [subject(6, 25)], flat: null };

const row = (i: number, extra: Partial<InsufficientRowView> = {}): InsufficientRowView => ({
  id: `c${i}`,
  name: `Candidate ou candidat ${i}`,
  reason: { kind: 'too-few-positions', known: 12, answered: 21, required: 13 },
  coverage: 0.4,
  withdrawn: false,
  summary,
  ...extra,
});
const onPriorities = row(2, { reason: { kind: 'too-few-on-priorities', known: 17, answered: 21 }, coverage: 0.7, summary: { ...summary, priorities: [subject(1, null), subject(2, null), subject(3, null)] } });
const noAnswer = row(3, { reason: { kind: 'no-answer' }, summary: null });

const meta = {
  title: 'UI/InsufficientList',
  component: InsufficientList,
  args: { rows: [row(1), onPriorities, row(4, { withdrawn: true })], selected: [], onOpen: fn(), onToggleCompare: fn(), expanded: new Set<string>(), onExpandedChange: fn(), onOpenSubject: fn() },
} satisfies Meta<typeof InsufficientList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plusieurs: Story = {};
export const TropPeuDePositions: Story = { name: 'Raison : trop peu de positions', args: { rows: [row(1), row(2, { reason: { kind: 'too-few-positions', known: 0, answered: 1, required: 1 }, coverage: 0, summary: null })] } };
export const TropPeuSurLesSujetsCles: Story = { name: 'Raison : trop peu sur les sujets clés', args: { rows: [onPriorities] } };
export const AucuneReponse: Story = { name: 'Raison : aucune réponse', args: { rows: [noAnswer] } };
export const AucunSujetAvecScore: Story = { name: 'Aucun sujet avec score', args: { rows: [row(1, { reason: { kind: 'too-few-positions', known: 1, answered: 3, required: 2 }, summary: null })] } };
export const Tous: Story = { name: 'Tous en données insuffisantes', args: { rows: Array.from({ length: 6 }, (_, i) => row(i + 1)) } };
export const Vide: Story = { name: 'Vide (non rendu)', args: { rows: [] } };
export const Etroit375: Story = { name: 'Étroit 375 px', globals: { viewport: { value: 'mobile375', isRotated: false } } };
export const Etroit320: Story = { name: 'Étroit 320 px', args: { expanded: new Set(['c1']) }, globals: { viewport: { value: 'mobile320', isRotated: false } } };
export const Sombre: Story = { name: 'Thème sombre', globals: { theme: 'sombre' } };
