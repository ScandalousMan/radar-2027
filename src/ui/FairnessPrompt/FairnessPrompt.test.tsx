import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fr, renderWithIntl } from '@/lib/test-utils';
import { FairnessPrompt } from './FairnessPrompt';

const L = fr.ui.fairnessPrompt;
const mailtoHref = (verdict: string) => `mailto:contact@exemple.invalid?subject=${verdict}`;

describe('FairnessPrompt', () => {
  it('question, puis merci et lien e-mail ; un seul verdict', async () => {
    const onVerdict = vi.fn();
    const { container } = renderWithIntl(<FairnessPrompt onVerdict={onVerdict} mailtoHref={mailtoHref} />);
    const live = container.querySelector('[aria-live="polite"]')!;
    expect(live).toBeEmptyDOMElement();
    expect(screen.queryByRole('link')).toBeNull();
    const group = screen.getByRole('group', { name: L.question });
    expect(within(group).getAllByRole('button').map((b) => b.textContent)).toEqual([L.yes, L.partly, L.no]);

    await userEvent.click(within(group).getByRole('button', { name: L.partly }));
    expect(onVerdict.mock.calls).toEqual([['en-partie']]);
    expect(live).toHaveTextContent(L.thanks);
    expect(screen.queryByRole('button')).toBeNull();
    const link = screen.getByRole('link', { name: L.comment });
    expect(link).toHaveAttribute('href', mailtoHref('en-partie'));
    expect(link).toHaveFocus();
  });

  it('verdict déjà donné : merci d’emblée, sans nouvel envoi ni prise de focus', () => {
    const onVerdict = vi.fn();
    renderWithIntl(<FairnessPrompt defaultVerdict="non" onVerdict={onVerdict} mailtoHref={mailtoHref} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: L.comment })).not.toHaveFocus();
    expect(onVerdict).not.toHaveBeenCalled();
  });
});
