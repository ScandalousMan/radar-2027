// Votre place parmi les candidats (015, US1) : vue du dessus, candidats affichés, sélection gardée.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Answer, Mode } from '../src/core/types';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { expectedBoard, linkFor, msg, servePublished, stateFor } from './fixtures/published';

const FOUR = ['t01', 't04', 't07', 't10'];
const cycle = (i: number): Exclude<Answer, 'unanswered'> => ([-2, -1, 0, 1, 2] as const)[i % 5]!;
const main = (page: Page) => page.getByRole('main');
const section = (page: Page) => page.getByRole('region', { name: msg('ui.place.title') });
const radar = (page: Page) => section(page).locator('svg[data-radar]:visible');
const candidate = (page: Page, id: string) => section(page).locator(`[data-place-candidate="${id}"]`);

async function open(page: Page, mode: Mode = 'full') {
  await servePublished(page, { current: 1 });
  const state = stateFor(mode, FOUR, cycle);
  await page.goto(linkFor(state));
  await expect(main(page).locator('[data-open-candidate]').first()).toBeVisible();
  return expectedBoard(state);
}

/** Emplacement → candidat, lu dans la légende du radar. */
const legend = (page: Page) => section(page).getByRole('list', { name: msg('ui.radarChart.legend') }).getByRole('listitem').allInnerTexts();
const slots = (page: Page) => radar(page).locator('g[data-series]').evaluateAll((gs) => gs.map((g) => g.getAttribute('data-series')));

test('vue du dessus : valeurs du cœur, quatre candidats au plus, un au moins', { tag: '@parcours' }, async ({ page }) => {
  const board = await open(page);
  const ids = board.ranked.map((s) => s.candidate.id);
  const names = board.ranked.map((s) => s.candidate.name);
  await expect(section(page).locator('[data-place-candidate]')).toHaveCount(ids.length);
  expect(await legend(page)).toEqual(names.slice(0, 3));

  await candidate(page, ids[3]!).click();
  await expect(radar(page).locator('g[data-series]')).toHaveCount(4);
  for (const [i, score] of board.ranked.slice(0, 4).entries()) {
    for (const theme of score.themes) {
      if (theme.kind !== 'theme') continue;
      const point = radar(page).locator(`[data-point="${i + 1}/${theme.themeId}"]`);
      if (theme.score === null) await expect(point).toHaveCount(0);
      else await expect(point).toHaveAttribute('data-value', String(theme.score.percent));
    }
  }

  // Le cinquième est refusé, avec sa raison.
  const fifth = candidate(page, ids[4]!);
  await expect(fifth).toHaveAttribute('aria-disabled', 'true');
  await expect(fifth).toHaveAccessibleDescription(msg('ui.place.candidates.limit'));
  await fifth.click({ force: true });
  await expect(fifth).toHaveAttribute('aria-pressed', 'false');

  // Un retrait ne change pas les autres emplacements ; le suivant prend la place libre.
  await candidate(page, ids[0]!).click();
  expect(await slots(page)).toEqual(['2', '3', '4']);
  expect(await legend(page)).toEqual(names.slice(1, 4));
  await fifth.click();
  expect(await slots(page)).toEqual(['1', '2', '3', '4']);
  expect(await legend(page)).toEqual([names[4]!, ...names.slice(1, 4)]);

  for (const id of [ids[4]!, ids[1]!, ids[2]!]) await candidate(page, id).click();
  const last = candidate(page, ids[3]!);
  await expect(last).toHaveAccessibleDescription(msg('ui.place.candidates.last'));
  await last.click({ force: true });
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expectNoHorizontalScroll(page);
});

test('sélection retrouvée après une fiche et une comparaison, oubliée au changement de lien', async ({ page }) => {
  const board = await open(page);
  const names = board.ranked.map((s) => s.candidate.name);
  await candidate(page, board.ranked[1]!.candidate.id).click();
  await candidate(page, board.ranked[5]!.candidate.id).click();
  const chosen = [names[0]!, names[5]!, names[2]!];
  expect(await legend(page)).toEqual(chosen);

  await main(page).locator('[data-open-candidate]').first().click();
  await expect(section(page)).toHaveCount(0);
  await page.goBack();
  await expect(section(page)).toBeVisible();
  expect(await legend(page)).toEqual(chosen);

  for (const s of board.ranked.slice(0, 2)) await main(page).locator(`[data-compare-candidate="${s.candidate.id}"]`).click();
  await page.locator('[data-compare-open]').click();
  await expect(section(page)).toHaveCount(0);
  await page.goBack();
  await expect(section(page)).toBeVisible();
  expect(await legend(page)).toEqual(chosen);

  const other = stateFor('full', FOUR, (i) => cycle(i + 2));
  await page.evaluate((hash) => {
    window.location.hash = hash;
  }, linkFor(other).split('#')[1]!);
  const next = expectedBoard(other).ranked.slice(0, 3).map((s) => s.candidate.name);
  await expect(section(page)).toBeVisible();
  await expect.poll(() => legend(page)).toEqual(next);
});

test('mode court : radar des trois premiers, sans la section', { tag: '@parcours' }, async ({ page }) => {
  await open(page, 'short');
  await expect(main(page).getByRole('heading', { name: /3 premiers candidats/ })).toBeVisible();
  await expect(main(page).locator('svg[data-radar]:visible')).toHaveCount(1);
  await expect(section(page)).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`320 px, ${colorScheme} : clavier, sans défilement horizontal ni violation axe`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 720 });
    const board = await open(page);
    const fourth = candidate(page, board.ranked[3]!.candidate.id);
    await candidate(page, board.ranked[2]!.candidate.id).focus();
    await page.keyboard.press('Tab');
    await expect(fourth).toBeFocused();
    await expect(fourth).toBeInViewport();
    await page.keyboard.press('Space');
    await expect(fourth).toHaveAttribute('aria-pressed', 'true');
    await expect(radar(page)).toHaveAttribute('data-radar', 'compact');
    await expectNoHorizontalScroll(page);
    const { violations } = await new AxeBuilder({ page }).include('main').analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}
