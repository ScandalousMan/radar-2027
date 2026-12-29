import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithIntl } from '@/lib/test-utils';
import { Dialog, DialogBody, DialogFooter, DialogHeader } from './Dialog';

function Harness({ onClose = vi.fn(), mounted = true }: { onClose?: () => void; mounted?: boolean }) {
  const [open, setOpen] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir
      </button>
      {mounted ? (
        <Dialog
          open={open}
          labelledBy="titre"
          initialFocus={title}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
        >
          <DialogHeader>
            <h2 id="titre" ref={title} tabIndex={-1}>
              Titre
            </h2>
          </DialogHeader>
          <DialogBody labelledBy="titre">
            <p>Contenu</p>
          </DialogBody>
          <DialogFooter>
            <button type="button">Pied</button>
          </DialogFooter>
        </Dialog>
      ) : null}
    </>
  );
}

const dialog = () => document.querySelector('dialog')!;
const root = document.documentElement;
const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
  expect(dialog()).toHaveAttribute('open');
};

afterEach(() => vi.restoreAllMocks());

describe('Dialog', () => {
  it('s’ouvre nommée, focus sur l’élément choisi', async () => {
    renderWithIntl(<Harness />);
    expect(dialog()).not.toHaveAttribute('open');
    await open();
    expect(screen.getByRole('dialog', { name: 'Titre' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Titre' })).toHaveFocus();
  });

  it('Échap et appui à l’extérieur ferment, le focus revient sans faire défiler la page', async () => {
    const onClose = vi.fn();
    renderWithIntl(<Harness onClose={onClose} />);
    const trigger = screen.getByRole('button', { name: 'Ouvrir' });
    await open();
    const focus = vi.spyOn(trigger, 'focus');
    fireEvent(dialog(), new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(dialog()).not.toHaveAttribute('open');
    expect(trigger).toHaveFocus();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    await open();
    await userEvent.click(dialog());
    expect(onClose).toHaveBeenCalledTimes(2);
    expect(trigger).toHaveFocus();
  });

  it('un appui dans le contenu, ou une sélection de texte relâchée dehors, ne ferme pas', async () => {
    const onClose = vi.fn();
    renderWithIntl(<Harness onClose={onClose} />);
    await open();
    await userEvent.click(screen.getByText('Contenu'));
    fireEvent.pointerDown(screen.getByText('Contenu'));
    fireEvent.click(dialog());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('fermée par le navigateur lui-même (geste retour) : l’état suit', async () => {
    const onClose = vi.fn();
    renderWithIntl(<Harness onClose={onClose} />);
    await open();
    fireEvent(dialog(), new Event('cancel'));
    onClose.mockClear();
    await open();
    dialog().close();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('la page ne défile pas derrière et garde sa largeur, même si la boîte disparaît ouverte', async () => {
    vi.spyOn(root, 'clientWidth', 'get').mockReturnValue(window.innerWidth - 15);
    const { rerender } = renderWithIntl(<Harness />);
    await open();
    expect(root.style.overflow).toBe('hidden');
    expect(root.style.paddingRight).toBe('15px');
    fireEvent(dialog(), new Event('cancel', { cancelable: true }));
    expect(root.style.overflow).toBe('');
    expect(root.style.paddingRight).toBe('');
    await open();
    rerender(<Harness mounted={false} />);
    expect(root.style.overflow).toBe('');
  });
});
