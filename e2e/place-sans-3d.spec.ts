// Votre place parmi les candidats sans WebGL (015, US4 3) : radar et tableaux, sans message ni trace.
// Fichier à part : Playwright n'accepte `launchOptions` qu'au niveau du fichier.
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import playwrightConfig from '../playwright.config';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { expectedRows, positionRows } from './fixtures/place';
import { linkFor, msg, servePublished, stateFor } from './fixtures/published';

const launchOptions = playwrightConfig.projects![0]!.use!.launchOptions!;
test.use({ launchOptions: { ...launchOptions, args: [...launchOptions.args!, '--disable-3d-apis'] } });

for (const width of [320, 1280]) {
  test(`${width} px : radar, filtre et tableaux des positions`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // La mesure d'audience, bloquée par playwright.config.ts, n'est pas une erreur du site.
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.location().url.includes('umami') && errors.push(m.text()));
    await page.setViewportSize({ width, height: 800 });
    await servePublished(page, { current: 1 });
    const state = stateFor('full', ['t01', 't04', 't07', 't10'], (i) => ([-2, -1, 0, 1, 2] as const)[i % 5]!);
    await page.goto(linkFor(state));
    const section = page.getByRole('region', { name: msg('ui.place.title') });
    await section.scrollIntoViewIfNeeded();
    await expect(section.locator('[data-place-view]')).toHaveCount(0);
    await expect(section.locator('canvas')).toHaveCount(0);
    await expect(section.locator('svg[data-radar]:visible')).toHaveCount(1);
    await section.locator('[data-place-candidate]').nth(3).click();
    await expect(section.locator('svg[data-radar]:visible g[data-series]')).toHaveCount(4);

    const keys: string[] = [];
    for (const key of ['t01', 't02', 't04']) {
      await section.locator(`[data-place-subject="${key}"]`).click();
      keys.push(key);
      await expect(section.locator('details[data-position-table]')).toHaveAttribute('open', '');
      await expect(section.locator(`[data-layout="${width < 640 ? 'blocks' : 'table'}"]`)).toBeVisible();
      expect(await positionRows(section)).toEqual(expectedRows(state, keys));
      await expect(section.locator('[data-place-candidate]').first()).toBeVisible();
      await expectNoHorizontalScroll(page);
      const { violations } = await new AxeBuilder({ page }).include('[data-place]').analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    }
    for (const key of keys) await section.locator(`[data-place-subject="${key}"]`).click();
    await expect(section.locator('svg[data-radar]:visible g[data-series]')).toHaveCount(4);
    expect(errors).toEqual([]);
  });
}
