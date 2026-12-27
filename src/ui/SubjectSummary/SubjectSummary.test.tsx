import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { SubjectSummary, type SubjectSummaryProps, type SummaryRowView } from './SubjectSummary';

const L = fr.ui.subjectSummary;
const row = (subjectId: string, label: string, percent: number | null, count = 2, hasQuestions = true): SummaryRowView => ({ subjectId, label, percent, count, hasQuestions });

const base = {
  name: 'Jeanne Dupont',
  priorities: [row('eco', 'Économie', 62), row('sante', 'Santé', null, 1), row('energie', 'Énergie', null, 0, false)],
  most: [row('ecole', 'École', 90, 1)],
  least: [row('justice', 'Justice', 12, 3)],
  flat: null,
  expanded: false,
};

function setup(props: Partial<SubjectSummaryProps> = {}) {
  const callbacks = { onExpandedChange: vi.fn(), onOpenSubject: vi.fn() };
  renderWithIntl(<SubjectSummary {...base} {...callbacks} {...props} />);
  return callbacks;
}

describe('SubjectSummary', () => {
  it('trois listes titrées ; pourcentage et nombre de questions en texte', () => {
    setup();
    for (const title of [L.priorities, L.most, L.least]) expect(screen.getByRole('heading', { level: 4, name: title })).toBeInTheDocument();
    const most = screen.getByRole('list', { name: L.most });
    expect(within(most).getAllByRole('listitem')).toHaveLength(1);
    expect(most.querySelector('[aria-hidden]')).toHaveTextContent(/^École90\s%1 question$/);
    expect(screen.getByRole('list', { name: L.least })).toHaveTextContent('3 questions');
  });

  it('nom accessible : sujet, pourcentage, candidat, nombre de questions et action', async () => {
    const c = setup();
    await userEvent.click(screen.getByRole('button', { name: /^Économie, 62\s% avec Jeanne Dupont, 2 questions\. Voir les questions$/ }));
    expect(c.onOpenSubject).toHaveBeenCalledWith('eco');
  });

  it('sujet clé sans score : bouton si la personne y a répondu, simple texte sinon', async () => {
    const c = setup();
    const list = screen.getByRole('list', { name: L.priorities });
    await userEvent.click(within(list).getByRole('button', { name: 'Santé, pas assez de données pour Jeanne Dupont. Voir les questions' }));
    expect(c.onOpenSubject).toHaveBeenCalledWith('sante');
    const last = within(list).getAllByRole('listitem')[2]!;
    expect(last).toHaveTextContent(`Énergie${fr.ui.themeScoreList.undefined}`);
    expect(within(last).queryByRole('button')).toBeNull();
  });

  it('barre décorative : aucun rôle meter', () => {
    setup();
    expect(screen.queryByRole('meter')).toBeNull();
  });

  it('liste vide : aucun titre', () => {
    setup({ least: [] });
    expect(screen.queryByRole('heading', { name: L.least })).toBeNull();
    expect(screen.getByRole('heading', { name: L.most })).toBeInTheDocument();
  });

  it('tous les autres sujets au même pourcentage : une ligne, sans liste', () => {
    setup({ most: [], least: [], flat: { percent: 50, count: 12 } });
    expect(screen.getByText(/^Sur 12 autres sujets, votre score est le même\s: 50\s%\.$/)).toBeInTheDocument();
    expect(screen.getAllByRole('list')).toHaveLength(1);
  });

  it('bouton des autres sujets : état reçu, libellé et rappel', async () => {
    const c = setup();
    const more = screen.getByRole('button', { name: 'Voir les autres sujets pour Jeanne Dupont' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById(more.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('list', { name: L.most }));
    await userEvent.click(more);
    expect(c.onExpandedChange).toHaveBeenCalledWith(true);
  });

  it('ouvert : le bouton masque', async () => {
    const c = setup({ expanded: true });
    const less = screen.getByRole('button', { name: 'Masquer les autres sujets pour Jeanne Dupont' });
    expect(less).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(less);
    expect(c.onExpandedChange).toHaveBeenCalledWith(false);
  });

  it('aucun autre sujet : pas de bouton à déplier', () => {
    setup({ most: [], least: [] });
    expect(screen.queryByRole('button', { expanded: false })).toBeNull();
  });
});
