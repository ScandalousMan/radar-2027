import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Explanations } from '@/core/dataset';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { FILE, STATEMENT } from './fixture';
import { QuestionExplanation, type QuestionExplanationProps } from './QuestionExplanation';

const L = fr.ui.explanation;
const IDS = FILE.explanations.map((e) => e.question);

function mount(props: Partial<QuestionExplanationProps> = {}, load: () => Promise<Explanations> = async () => FILE) {
  const spy = vi.fn(load);
  renderWithIntl(
    <ExplanationsProvider questions={IDS} load={spy}>
      <p id="enonce">{STATEMENT}</p>
      <QuestionExplanation questionId="avec-situation" statement={STATEMENT} {...props} />
    </ExplanationsProvider>,
  );
  return spy;
}
const trigger = () => screen.getByRole('button', { name: L.open });
const dialog = () => screen.getByRole('dialog', { name: STATEMENT });
const ready = () => screen.findByRole('heading', { level: 3, name: L.openPoints });

describe('QuestionExplanation', () => {
  it('n’affiche rien sans explication, ni hors d’un fournisseur', () => {
    mount({ questionId: 'autre' });
    expect(screen.queryByRole('button')).toBeNull();
    const { container } = renderWithIntl(<QuestionExplanation questionId="avec-situation" statement={STATEMENT} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lien fermé au départ, sans rien demander', () => {
    const load = mount();
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog');
    expect(trigger()).not.toHaveAttribute('aria-describedby');
    expect(trigger()).toHaveClass('min-h-touch', 'text-accent', 'underline');
    expect(document.querySelector('dialog')).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it('ouvre la modale : focus sur l’énoncé, chargement, puis explication ; une réouverture ne recharge pas', async () => {
    const load = mount();
    await userEvent.click(trigger());
    expect(within(dialog()).getByRole('heading', { level: 2, name: STATEMENT })).toHaveFocus();
    await ready();
    expect(screen.queryByText(L.loading)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: L.back }));
    expect(document.querySelector('dialog')).toBeNull();
    expect(trigger()).toHaveFocus();
    await userEvent.click(trigger());
    expect(screen.getByRole('heading', { level: 3, name: L.openPoints })).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('chargement en cours : l’énoncé et la fermeture sont déjà là', async () => {
    mount({}, () => new Promise(() => {}));
    await userEvent.click(trigger());
    expect(within(dialog()).getByRole('status')).toHaveTextContent(L.loading);
    expect(within(dialog()).getByRole('button', { name: L.back })).toBeInTheDocument();
    await userEvent.click(within(dialog()).getByRole('button', { name: fr.glossary.close }));
    expect(trigger()).toHaveFocus();
  });

  it('échec : message et « Réessayer », qui relance et garde le focus dans la modale', async () => {
    let calls = 0;
    const load = mount({}, async () => {
      if (++calls === 1) throw new TypeError('réseau');
      return FILE;
    });
    await userEvent.click(trigger());
    expect(await screen.findByRole('alert')).toHaveTextContent(L.error);
    await userEvent.click(screen.getByRole('button', { name: fr.questionnaire.retry }));
    expect(screen.getByRole('heading', { level: 2, name: STATEMENT })).toHaveFocus();
    await ready();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('explication absente du fichier reçu : même message', async () => {
    mount({}, async () => ({ ...FILE, explanations: [] }));
    await userEvent.click(trigger());
    expect(await screen.findByRole('alert')).toHaveTextContent(L.error);
  });

  it('Échap et appui à l’extérieur ferment et rendent le focus', async () => {
    mount();
    for (const close of [() => fireEvent(dialog(), new Event('cancel', { cancelable: true })), () => userEvent.click(dialog())]) {
      await userEvent.click(trigger());
      await ready();
      await close();
      await waitFor(() => expect(document.querySelector('dialog')).toBeNull());
      expect(trigger()).toHaveFocus();
    }
  });

  it('dans les résultats : lien relié à son énoncé, pied « Fermer »', async () => {
    mount({ place: 'results', describedBy: 'enonce' });
    expect(trigger()).toHaveAccessibleDescription(STATEMENT);
    await userEvent.click(trigger());
    await ready();
    expect(screen.queryByRole('button', { name: L.back })).toBeNull();
    // La croix et le bouton du pied.
    expect(screen.getAllByRole('button', { name: fr.glossary.close })).toHaveLength(2);
  });
});
