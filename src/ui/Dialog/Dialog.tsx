'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

export type DialogProps = {
  open: boolean;
  /** Échap, appui à l'extérieur ou geste retour ; le contenu l'appelle pour ses propres boutons. */
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  /** Élément qui reçoit le focus à l'ouverture. */
  initialFocus: RefObject<HTMLElement | null>;
  children: ReactNode;
};

/** Bloque le défilement de la page ; la place de la barre de défilement est gardée, la largeur ne change pas. */
function lockPage(): () => void {
  const root = document.documentElement;
  const { overflow, paddingRight } = root.style;
  const scrollbar = window.innerWidth - root.clientWidth;
  root.style.overflow = 'hidden';
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
  return () => {
    root.style.overflow = overflow;
    root.style.paddingRight = paddingRight;
  };
}

/**
 * Boîte modale commune (018, R7) par `<dialog>` natif : piège de focus natif, page immobile
 * derrière, focus rendu à l'élément qui l'a ouverte.
 */
export function Dialog({ open, onClose, labelledBy, describedBy, initialFocus, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  /** Appui commencé dans le contenu : une sélection de texte relâchée dehors ne ferme pas la boîte. */
  const pressedInside = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    initialFocus.current?.focus();
    const unlock = lockPage();
    return () => {
      unlock();
      dialog.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, initialFocus]);

  return (
    // Le clic sur le fond (la boîte elle-même, hors contenu) ferme ; Échap est géré par l'événement natif `cancel`.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className="m-auto w-full max-w-content flex-col rounded-lg border border-border bg-surface p-0 text-fg shadow-md backdrop:bg-fg/40 open:flex"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        // Certains navigateurs ferment la boîte sans événement `cancel` annulable : l'état suit.
        if (open && !event.currentTarget.open) onClose();
      }}
      onPointerDown={(event) => {
        pressedInside.current = event.target !== event.currentTarget;
      }}
      onClick={(event) => {
        const outside = event.target === event.currentTarget && !pressedInside.current;
        pressedInside.current = false;
        if (outside) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

/** En-tête fixe : reste visible pendant que `DialogBody` défile. */
export function DialogHeader({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 items-start justify-between gap-3 border-b border-border py-3 pr-3 pl-4">{children}</div>;
}

/**
 * Contenu qui défile, atteignable au clavier. Sur un écran très bas, c'est la boîte entière qui
 * défile : le contenu garde une hauteur lisible et le pied reste visible. `relative` garde les textes
 * `sr-only`, en position absolue, dans la zone qui défile : sans lui, ils agrandissent la boîte.
 */
export function DialogBody({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  return (
    // Une zone qui défile doit recevoir le focus pour être parcourue aux flèches.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div role="region" aria-labelledby={labelledBy} tabIndex={0} className="relative min-h-24 flex-auto overflow-y-auto overscroll-contain p-4 -outline-offset-2">
      {children}
    </div>
  );
}

/** Pied fixe : actions de la boîte. */
export function DialogFooter({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 flex shrink-0 flex-col gap-2 border-t border-border bg-surface px-4 py-3 sm:flex-row sm:justify-end">{children}</div>;
}
