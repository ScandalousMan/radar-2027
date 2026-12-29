// Accessibilité des pages composées (012, FR-002, contracts/pages-and-metadata.md § 6) : axe sur
// chaque page du parcours, thèmes clair et sombre ; échec sur `serious` ou `critical`.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { serveExplanations, WITH_INFOGRAPHIC } from './fixtures/explanations';
import { linkFor, msg, servePublished, stateFor } from './fixtures/published';

const FOUR = ['t01', 't04', 't07', 't10'];
const cycle = (i: number) => ([-2, -1, 0, 1, 2] as const)[i % 5]!;

async function check(page: Page) {
  await expectNoHorizontalScroll(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  const blocking = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => ({ id: v.id, impact: v.impact, targets: v.nodes.map((n) => n.target.join(' ')).slice(0, 5) }));
  expect(blocking, `violations axe sur ${page.url()}`).toEqual([]);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`axe — thème ${colorScheme}`, { tag: '@parcours' }, () => {
    test.use({ colorScheme });

    test.beforeEach(async ({ page }) => {
      await servePublished(page);
    });

    test('accueil, méthodologie, journal, mentions légales, confidentialité', async ({ page }) => {
      for (const path of ['/', '/methodologie', '/journal', '/mentions-legales', '/confidentialite']) {
        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
        await check(page);
      }
    });

    test('résultats avec un résumé ouvert à 320 px, puis fiche ouverte sur un sujet (017)', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.goto(linkFor(stateFor('short', FOUR, cycle)));
      const item = page.getByRole('list', { name: msg('ui.rankingList.label') }).locator(':scope > li').first();
      await item.getByRole('button', { name: new RegExp(`^${msg('ui.subjectSummary.more')}`) }).click();
      await expect(item.getByText(msg('ui.subjectSummary.most'))).toBeVisible();
      await check(page);
      await item.locator('[data-open-subject]').last().click();
      await expect(page.locator('[data-group] > h3:focus')).toHaveCount(1);
      await expect(page.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      await check(page);
    });

    test('ce qui sépare deux candidats : sources lues, puis en échec, à 320 px (017)', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      const href = linkFor(stateFor('short', FOUR, cycle));
      const section = page.locator('[data-differences]');
      await page.goto(href);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toContainText('Citation de');
      await expect(section.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      await check(page);
      await page.route('**/data/versions/*/candidates/*.json', (route) => route.abort());
      await page.reload();
      await section.scrollIntoViewIfNeeded();
      await expect(section).toContainText(msg('results.differences.error'));
      await check(page);
    });

    test('explication ouverte, puis ses sources, depuis une fiche à 320 px (018)', async ({ page }) => {
      await serveExplanations(page);
      await page.setViewportSize({ width: 320, height: 720 });
      const state = stateFor('short', ['t02', 't05', 't08'], cycle);
      await page.goto(linkFor(state));
      await page.locator('[data-open-candidate]').first().click();
      await page.locator(`li[data-question="${WITH_INFOGRAPHIC.question}"]`).getByRole('button', { name: msg('ui.explanation.open') }).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('figure')).toBeVisible();
      await check(page);
      await dialog.getByText(msg('ui.explanation.sources'), { exact: true }).click();
      await expect(dialog.getByRole('heading', { level: 4 }).first()).toBeVisible();
      await check(page);
    });

    test('sujets, mode, questionnaire, fin, résultats', async ({ page }) => {
      test.setTimeout(90_000);
      await page.goto('/questionnaire');
      await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.themes.title') })).toBeVisible();
      await check(page);
      for (const id of FOUR) await page.getByRole('button', { name: id, exact: true }).click();
      await page.getByRole('button', { name: msg('questionnaire.themes.continue') }).click();
      await expect(page).toHaveURL(/\/questionnaire\/mode$/);
      await check(page);
      await page.getByText(msg('ui.modeChoice.short.title'), { exact: true }).click();
      await page.getByRole('button', { name: msg('questionnaire.mode.continue') }).click();
      await expect(page).toHaveURL(/\/questionnaire\/questions$/);
      await check(page);
      for (let n = 1; n <= 25; n++) {
        await expect(page.getByText(msg('questionnaire.questions.progress', { n, total: 25 }), { exact: true }).first()).toBeVisible();
        await page.locator('label').filter({ hasText: new RegExp(`^${msg('ui.likert.skip')}$`) }).click();
      }
      await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
      await check(page);
      await page.goto(linkFor(stateFor('short', FOUR, cycle)));
      await expect(page.getByRole('heading', { level: 1, name: msg('results.title') })).toBeVisible();
      await check(page);
    });
  });
}
