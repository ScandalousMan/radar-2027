import { expect, userEvent } from 'storybook/test';

/** Valeur calculée d'une couleur de token, au format du navigateur (`rgb(…)`), dans l'apparence courante. */
function tokenColor(name: string, near: HTMLElement): string {
  const probe = document.createElement('span');
  probe.style.color = `var(${name})`;
  near.append(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

/** Surlignage d'un terme défini (016, FR-009a), contrôlé sur le style calculé et non sur les classes. */
export async function expectHighlighted(term: HTMLElement) {
  const parent = term.parentElement!;
  const style = getComputedStyle(term);
  await expect(style.backgroundColor).toBe(tokenColor('--color-accent-soft', parent));
  await expect(style.textDecorationLine).toBe('underline');
  await expect(style.textDecorationStyle).toBe('solid');
  await expect(style.textDecorationThickness).toBe('2px');
  await expect(style.textDecorationColor).toBe(tokenColor('--color-accent', parent));
  await expect(Number.parseFloat(style.textUnderlineOffset)).toBeCloseTo(Number.parseFloat(style.fontSize) * 0.2, 1);
  await expect(style.getPropertyValue('box-decoration-break') || style.getPropertyValue('-webkit-box-decoration-break')).toBe('clone');
  await expect(style.color).toBe(getComputedStyle(parent).color);
}

/** Anneau de focus du design system, réellement tracé au clavier (`outline-style` compris). */
export async function expectFocusRing(term: HTMLElement) {
  await userEvent.tab();
  await expect(term).toHaveFocus();
  const style = getComputedStyle(term);
  await expect(style.outlineStyle).toBe('solid');
  await expect(style.outlineWidth).toBe('2px');
  await expect(style.outlineColor).toBe(tokenColor('--color-focus', term.parentElement!));
}

/** Terme coupé en fin de ligne : au moins deux fragments, sans élargir ni rehausser les lignes de l'énoncé. */
export async function expectSplitAcrossLines(term: HTMLElement, statement: HTMLElement) {
  await expect(term.getClientRects().length).toBeGreaterThan(1);
  const { lineHeight } = getComputedStyle(statement);
  const lines = statement.getBoundingClientRect().height / Number.parseFloat(lineHeight);
  await expect(Math.abs(lines - Math.round(lines))).toBeLessThan(0.05);
  await expect(statement.scrollWidth).toBeLessThanOrEqual(statement.clientWidth);
}
