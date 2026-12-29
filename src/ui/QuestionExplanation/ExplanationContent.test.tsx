import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { fr, norm, renderWithIntl } from '@/lib/test-utils';
import { ExplanationContent } from './ExplanationContent';
import { STATEMENT, WITH_INFOGRAPHIC, WITH_SITUATION, WITHOUT_REMINDER } from './fixture';

const L = fr.ui.explanation;
const mount = (explanation = WITH_INFOGRAPHIC) => renderWithIntl(<ExplanationContent explanation={explanation} statement={STATEMENT} />).container;
const headings = () => screen.getAllByRole('heading', { level: 3 }).map((h) => norm(h.textContent!));
const openSources = async () => {
  await userEvent.click(screen.getByText(L.sources));
  return within(document.querySelector('details')!);
};

describe('ExplanationContent', () => {
  it('infographie, puis les deux avis dans l’ordre des réponses, puis les points ouverts', () => {
    const container = mount();
    expect(headings()).toEqual([L.disagree, L.agree, L.openPoints].map(norm));
    const figure = screen.getByRole('figure');
    expect(figure.compareDocumentPosition(screen.getAllByRole('heading', { level: 3 })[0]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(container).toHaveTextContent(norm(WITH_INFOGRAPHIC.open));
  });

  it('situation à la place de l’infographie', () => {
    mount(WITH_SITUATION);
    expect(headings()).toEqual([L.situation, L.disagree, L.agree, L.openPoints].map(norm));
    expect(screen.queryByRole('figure')).toBeNull();
    expect(screen.getByText(norm(WITH_SITUATION.situation!.text))).toBeInTheDocument();
  });

  it('les deux avis ont exactement le même style (FR-003)', () => {
    const container = mount();
    const [disagree, agree] = [...container.querySelectorAll('[data-opinion]')] as HTMLElement[];
    const shape = (el: Element): unknown => [el.tagName, el.className, [...el.children].map(shape)];
    expect(shape(disagree!)).toEqual(shape(agree!));
    expect(disagree).toHaveTextContent(norm(WITH_INFOGRAPHIC.disagree.text));
    expect(agree).toHaveTextContent(norm(WITH_INFOGRAPHIC.agree.text));
  });

  it('rappel de passer la question seulement si la réponse en dépend', () => {
    mount();
    expect(screen.getByText(L.skip)).toBeInTheDocument();
  });

  it('sans rappel', () => {
    mount(WITHOUT_REMINDER);
    expect(screen.queryByText(L.skip)).toBeNull();
  });

  it('sources repliées : chaque document cité avec sa page et sa date, faits admis et débattus, vérification', async () => {
    mount();
    expect(document.querySelector('details')).not.toHaveAttribute('open');
    const details = await openSources();
    expect(details.getAllByRole('heading', { level: 4 }).map((h) => norm(h.textContent!))).toEqual([WITH_INFOGRAPHIC.infographic!.title, L.disagree, L.agree, L.agreed, L.debated].map(norm));
    const a = details.getByRole('link', { name: /^Contribution A/ });
    expect(a).toHaveAttribute('href', 'https://example.org/a');
    expect(a).toHaveAttribute('target', '_blank');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    expect(a.closest('p')).toHaveTextContent('Association fictive A, 14 juin 2025, p. 3');
    const text = norm(document.querySelector('details')!.textContent!);
    for (const part of ['Bilan annuel (document fictif)', 'p. 8 et 9', '40 tonnes de déchets', 'Commune inventée, 2025', WITH_INFOGRAPHIC.agreed[0]!.text, WITH_INFOGRAPHIC.debated[0]!.text, 'Sources vérifiées le 20 décembre 2026']) expect(text).toContain(norm(part));
  });

  it('source de la situation, avec son périmètre et son année', async () => {
    mount(WITH_SITUATION);
    const details = await openSources();
    expect(details.getAllByRole('heading', { level: 4 })[0]).toHaveTextContent(L.situation);
    expect(document.querySelector('details')).toHaveTextContent('Commune inventée, 2025');
  });

  it('signalement par GitHub ou e-mail', async () => {
    mount();
    const details = await openSources();
    const github = new URL(details.getByRole('link', { name: /^Signaler une erreur\s*\(nouvel onglet\)$/ }).getAttribute('href')!);
    expect(github.searchParams.get('question')).toBe('avec-infographie');
    expect(github.searchParams.get('enonce')).toBe(STATEMENT);
    expect(details.getByRole('link', { name: 'Signaler une erreur par e-mail' }).getAttribute('href')).toMatch(/^mailto:/);
  });
});
