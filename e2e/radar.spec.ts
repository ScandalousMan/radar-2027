// Radar de proximité (011, US4) : classement, fiche, comparaison à 4, 320 px, thème sombre, axe.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Answer, Mode } from '../src/core/types';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { expectedBoard, linkFor, msg, servePublished, stateFor } from './fixtures/published';

const FOUR = ['t01', 't04', 't07', 't10'];
const cycle = (i: number): Exclude<Answer, 'unanswered'> => ([-2, -1, 0, 1, 2] as const)[i % 5]!;
const main = (page: Page) => page.getByRole('main');
const visibleRadar = (page: Page) => main(page).locator('svg[data-radar]:visible');

async function open(page: Page, mode: Mode) {
  await servePublished(page, { current: 1 });
  const state = stateFor(mode, FOUR, cycle);
  await page.goto(linkFor(state));
  await expect(main(page).locator('[data-open-candidate]').first()).toBeVisible();
  // En mode complet, la section « place parmi les candidats » (015) remplace ce radar : place.spec.ts.
  if (mode === 'short') await expect(visibleRadar(page)).toHaveCount(1);
  return expectedBoard(state);
}

test('classement : radar des 3 premiers, valeurs du cœur, équivalent écrit', { tag: '@parcours' }, async ({ page }) => {
  const board = await open(page, 'short');
  await expect(main(page).locator('[data-summary]')).toHaveCount(3);
  for (const [i, score] of board.ranked.slice(0, 3).entries()) {
    for (const theme of score.themes) {
      const key = theme.kind === 'others' ? 'others' : theme.themeId;
      const point = visibleRadar(page).locator(`[data-point="${i + 1}/${key}"]`);
      if (theme.score === null) await expect(point).toHaveCount(0);
      else await expect(point).toHaveAttribute('data-value', String(theme.score.percent));
    }
  }
  await expect(visibleRadar(page)).toHaveAccessibleName(new RegExp(board.ranked[0]!.candidate.name));
  await main(page).getByText(msg('ui.radarChart.showTable')).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('fiche en mode complet : un axe par thème, un seul candidat', async ({ page }) => {
  await open(page, 'full');
  await main(page).locator('[data-open-candidate]').first().click();
  await expect(main(page).locator('[data-summary]')).toHaveCount(1);
  await expect(visibleRadar(page)).toHaveCount(1);
  expect(await visibleRadar(page).locator('[data-point]').count()).toBeGreaterThan(5);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`comparaison de 4 à 320 px, ${colorScheme} : lisible, sans défilement ni violation axe`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 720 });
    const board = await open(page, 'full');
    for (const s of board.ranked.slice(0, 4)) await main(page).locator(`[data-compare-candidate="${s.candidate.id}"]`).click();
    const url = page.url();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 4 }) }).click();
    await expect(visibleRadar(page).locator('g[data-series]')).toHaveCount(4);
    await expect(visibleRadar(page)).toHaveAttribute('data-radar', 'compact');
    await expect(main(page).getByRole('list', { name: msg('ui.radarChart.axes') }).getByRole('listitem')).toHaveCount(16);
    await expectNoHorizontalScroll(page);
    const { violations } = await new AxeBuilder({ page }).include('main').analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    expect(page.url()).toBe(url);
  });
}
