import { expect, type Page } from '@playwright/test';

/**
 * Aucun défilement horizontal (012, FR-002). Comparé à la largeur demandée et non à
 * `window.innerWidth` : en émulation mobile, un débordement élargit la fenêtre de mise en page.
 */
export async function expectNoHorizontalScroll(page: Page) {
  const width = page.viewportSize()!.width;
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), { message: `débordement horizontal sur ${page.url()}` }).toBeLessThanOrEqual(width);
}
