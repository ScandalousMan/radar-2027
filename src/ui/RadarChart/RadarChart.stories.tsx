import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { RadarChart } from './RadarChart';
import { RadarTable } from './RadarTable';

const THEMES = ['International', 'Société', 'Économie', 'Fiscalité', 'Immigration', 'Santé', 'Sécurité', 'Justice', 'Institutions', 'Démocratie', 'Numérique', 'Agriculture', 'Travail', 'Défense', 'Environnement', 'Transport', 'Énergie', 'Éducation'];
const axes = THEMES.map((label, i) => ({ key: `t${i}`, label, priority: i === 2 || i === 5 || i === 14 }));
const values = (seed: number) => THEMES.map((_, i) => 20 + ((i * 37 + seed * 23) % 76));
const holes = values(3).map((v, i) => (i % 4 === 1 ? null : v));
const shortAxes = [axes[2]!, axes[5]!, axes[14]!, axes[16]!, { key: 'others', label: '', priority: false }];
const serie = (slot: 1 | 2 | 3 | 4, v: readonly (number | null)[]) => ({ slot, name: `Candidate ou candidat ${slot}`, values: v });

const meta = {
  title: 'UI/RadarChart',
  component: RadarChart,
  args: { axes, series: [serie(1, values(1))] },
} satisfies Meta<typeof RadarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const DixHuitThemes: Story = { name: 'Un candidat, 18 thèmes' };
export const Quatre: Story = { name: 'Quatre candidats superposés', args: { series: [serie(1, values(1)), serie(2, values(2)), serie(3, values(3)), serie(4, values(4))] } };
export const AxesSansDonnees: Story = { name: 'Thèmes sans données', args: { series: [serie(1, holes)], withTable: true } };
export const Court: Story = { name: 'Mode court (autres thèmes)', args: { axes: shortAxes, series: [serie(1, [80, 45, 100, 60, 58]), serie(2, [30, 75, null, 20, 41])], withTable: true } };
export const Etroit320: Story = { name: 'Étroit 320 px', args: { series: [serie(1, values(1)), serie(2, holes)], withTable: true }, globals: { viewport: { value: 'mobile320', isRotated: false } } };
export const Sombre: Story = { name: 'Thème sombre', args: Quatre.args, globals: { theme: 'sombre' } };
export const TableauReplie: Story = { name: 'RadarTable, repliée', args: AxesSansDonnees.args, render: ({ axes, series }) => <RadarTable axes={axes} series={series} /> };
export const TableauDeplie: Story = { name: 'RadarTable, dépliée', args: AxesSansDonnees.args, render: ({ axes, series }) => <RadarTable axes={axes} series={series} defaultOpen /> };
