'use client';

import { useId, useRef } from 'react';
import { Button } from '@/ui/Button';
import { Dialog } from '@/ui/Dialog';

export type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  /** Action destructrice : bouton Confirmer en style `danger` ; Annuler reste le focus initial. */
  destructive?: boolean;
  onConfirm: () => void;
  /** Aussi appelé sur Échap et sur un clic hors de la boîte. */
  onCancel: () => void;
};

/** Confirmation modale (R12) : focus initial sur Annuler, Échap = annuler. Comportement commun dans `Dialog`. */
export function ConfirmDialog({ open, title, description, confirmLabel, cancelLabel, destructive = false, onConfirm, onCancel }: ConfirmDialogProps) {
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Dialog open={open} onClose={onCancel} labelledBy={titleId} describedBy={descriptionId} initialFocus={cancel}>
      <div className="flex flex-col gap-4 p-6">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        <p id={descriptionId} className="text-fg-muted">
          {description}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button ref={cancel} variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
