// Votre place parmi les candidats (015, US1) : colonne, vue du dessus, candidats affichés, sélection gardée.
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

const canvas = (page: Page) => section(page).locator('canvas');
const viewButton = (page: Page, view: 'column' | 'top') => section(page).locator(`[data-place-view="${view}"]`);

/** Fait approcher la section : la scène se charge, et la colonne remplace le radar. */
async function showColumn(page: Page) {
  await section(page).scrollIntoViewIfNeeded();
  await expect(canvas(page)).toBeVisible();
  await expect(viewButton(page, 'column')).toHaveAttribute('aria-pressed', 'true');
}

async function showTop(page: Page) {
  await showColumn(page);
  await viewButton(page, 'top').click();
  await expect(radar(page)).toBeVisible();
}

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
  await showTop(page);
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
  await showTop(page);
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
  await showTop(page);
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
    await showTop(page);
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

    await showColumnAgain(page);
    await expectNoHorizontalScroll(page);
    const column = await new AxeBuilder({ page }).include('main').analyze();
    expect(column.violations.map((v) => v.id)).toEqual([]);
  });
}

async function showColumnAgain(page: Page) {
  await viewButton(page, 'column').click();
  await expect(canvas(page)).toBeVisible();
}

/** Adresses des scripts qui contiennent le moteur de la scène. */
function engineScripts(page: Page) {
  const scripts: Promise<string | null>[] = [];
  page.on('response', (r) => {
    if (r.request().resourceType() === 'script') scripts.push(r.text().then((body) => (body.includes('WebGLRenderer') ? r.url() : null), () => null));
  });
  return async () => (await Promise.all(scripts)).filter((url) => url !== null);
}

test('colonne par défaut à l’approche, même sélection que vue du dessus, tableau du cœur', { tag: '@parcours' }, async ({ page }) => {
  const errors: string[] = [];
  // La mesure d'audience, bloquée par playwright.config.ts, n'est pas une erreur du site.
  page.on('console', (m) => m.type() === 'error' && !m.location().url.includes('umami') && errors.push(m.text()));
  const engine = engineScripts(page);
  const board = await open(page);
  await page.waitForLoadState('networkidle');
  expect(await engine()).toEqual([]);

  await showColumn(page);
  expect(await engine()).toHaveLength(1);
  await expect(radar(page)).toHaveCount(0);
  const shown = () => section(page).locator('[data-scene-name]').evaluateAll((ns) => ns.map((n) => n.getAttribute('data-scene-name')));
  const ids = board.ranked.map((s) => s.candidate.id);
  expect(await shown()).toEqual(ids.slice(0, 3));

  await candidate(page, ids[0]!).click();
  await candidate(page, ids[4]!).click();
  expect(await shown()).toEqual([ids[1], ids[2], ids[4]]);
  await section(page).getByText(msg('ui.radarChart.showTable')).click();
  const cells = await section(page).getByRole('table').locator('tbody tr').evaluateAll((rows) => rows.map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent!.replace(/\s/g, ' '))));
  // Colonnes par emplacement : le cinquième a pris la place libre du premier.
  const columns = [4, 1, 2].map((i) => board.ranked[i]!.themes.flatMap((t) => (t.kind === 'theme' ? [t.score?.percent ?? null] : [])));
  expect(cells).toEqual(columns[0]!.map((_, row) => columns.map((c) => (c[row] === null ? msg('ui.radarChart.missingAxis') : `${c[row]} %`))));

  await viewButton(page, 'top').click();
  const names = [4, 1, 2].map((i) => board.ranked[i]!.candidate.name);
  expect(await legend(page)).toEqual(names);
  await showColumnAgain(page);
  expect(await shown()).toEqual([ids[1], ids[2], ids[4]]);
  await expectNoHorizontalScroll(page);
  expect(errors).toEqual([]);
});

test('mode court : aucun fichier de scène demandé, même après défilement', async ({ page }) => {
  const engine = engineScripts(page);
  await open(page, 'short');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForLoadState('networkidle');
  expect(await engine()).toEqual([]);
});

test('rotation par les boutons, puis recentrage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await showColumn(page);
  // Le nom d'un sujet clé, toujours visible, suit la colonne.
  const label = section(page).locator('[data-scene-axis="t01"]');
  const at = () => label.evaluate((n) => n.style.transform);
  await expect.poll(at).toMatch(/translate/);
  const home = await at();
  for (const direction of ['left', 'right', 'up', 'down']) {
    const before = await at();
    await section(page).locator(`[data-place-rotate="${direction}"]`).click();
    await expect.poll(at).not.toBe(before);
  }
  await section(page).locator('[data-place-rotate="left"]').click();
  await expect.poll(at).not.toBe(home);
  await section(page).locator('[data-place-recenter]').click();
  await expect.poll(at).toBe(home);
});

test('passage du radar à la colonne : décalage de mise en page inférieur à 0,1', { tag: '@parcours' }, async ({ page }) => {
  await page.addInitScript(() => {
    const shifts: number[] = [];
    Object.assign(window, { shifts });
    // Tout décalage compte, même juste après une action.
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) shifts.push((e as unknown as { value: number }).value);
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await open(page);
  await page.waitForLoadState('networkidle');
  const total = () => page.evaluate(() => (window as unknown as { shifts: number[] }).shifts.reduce((a, b) => a + b, 0));
  const before = await total();
  await showColumn(page);
  await page.waitForTimeout(500);
  expect((await total()) - before).toBeLessThan(0.1);
});
