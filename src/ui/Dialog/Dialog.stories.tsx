import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useRef, useState } from 'react';
import { expect, fn, within } from 'storybook/test';
import { Button } from '@/ui/Button';
import { Dialog, DialogBody, DialogFooter, DialogHeader, type DialogProps } from './Dialog';

function Controlled({ paragraphs, onClose }: Pick<DialogProps, 'onClose'> & { paragraphs: number }) {
  const [open, setOpen] = useState(true);
  const title = useRef<HTMLHeadingElement>(null);
  const close = () => {
    onClose();
    setOpen(false);
  };
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Ouvrir
      </Button>
      <Dialog open={open} onClose={close} labelledBy="titre-boite" initialFocus={title}>
        <DialogHeader>
          <h2 id="titre-boite" ref={title} tabIndex={-1} className="text-lg font-semibold">
            Titre de la boîte
          </h2>
        </DialogHeader>
        <DialogBody labelledBy="titre-boite">
          {Array.from({ length: paragraphs }, (_, i) => (
            <p key={i} className="mb-4">
              Paragraphe de démonstration {i + 1}. Il montre comment le contenu défile entre l’en-tête et le pied.
            </p>
          ))}
        </DialogBody>
        <DialogFooter>
          <Button onClick={close}>Fermer</Button>
        </DialogFooter>
      </Dialog>
    </>
  );
}

const meta = {
  title: 'UI/Dialog',
  component: Controlled,
  args: { paragraphs: 1, onClose: fn() },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ContenuCourt: Story = { name: 'Contenu court' };

/** L'en-tête et le pied restent à l'écran, seul le contenu défile. */
const defile: Story['play'] = async ({ canvasElement }) => {
  const body = within(canvasElement.ownerDocument.body);
  const region = body.getByRole('region', { name: 'Titre de la boîte' });
  await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight);
  region.scrollTop = region.scrollHeight;
  for (const el of [body.getByRole('heading', { name: 'Titre de la boîte' }), body.getByRole('button', { name: 'Fermer' })]) {
    const { top, bottom } = el.getBoundingClientRect();
    await expect(top).toBeGreaterThanOrEqual(0);
    await expect(bottom).toBeLessThanOrEqual(window.innerHeight);
  }
};
export const ContenuHaut: Story = { name: 'Contenu plus haut que l’écran', args: { paragraphs: 30 }, play: defile };
export const ContenuHaut320: Story = { ...ContenuHaut, name: 'Contenu plus haut que l’écran, 320 px', globals: { viewport: { value: 'mobile320', isRotated: false } } };
