// « En savoir plus » sur une question (018, quickstart.md) contre l'export statique de `build:e2e`,
// avec la banque et les explications fictives.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { positionGaps } from '../src/core/summary/gaps';
import type { Answer, ResultState } from '../src/core/types';
import { serveExplanations, EXPLANATIONS, WITH_INFOGRAPHIC, WITH_SITUATION } from './fixtures/explanations';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { MEASURE_ENDPOINT } from './fixtures/measure';
import { bankOf, EXEMPLARITY_VERSION, expectedBoard, expectedSelection, linkFor, msg, servePublished, stateFor } from './fixtures/published';

const THREE = ['t02', 't05', 't08'];
const SHORT = expectedSelection('short', THREE).items.map((i) => i.question);
const ONCE = ['GET /data/explanations.json'];
const cycle = (i: number): Exclude<Answer, 'unanswered'> => ([-2, -1, 0, 1, 2] as const)[i % 5]!;

const main = (page: Page) => page.getByRole('main');
const link = (scope: Page | Locator) => scope.getByRole('button', { name: msg('ui.explanation.open') });
const statement = (questionId: string) => bankOf(1).questionById.get(questionId)!.text;
const modal = (page: Page, questionId: string) => page.getByRole('dialog', { name: statement(questionId), exact: true });
const progress = (page: Page, n: number) => page.getByText(msg('questionnaire.questions.progress', { n, total: SHORT.length }), { exact: true }).first();
const radio = (page: Page, key: string) => page.getByRole('radio', { name: msg(`ui.likert.${key}`), exact: true });
const next = (page: Page) => page.getByRole('button', { name: msg('questionnaire.questions.next') });

/** Ouvre le questionnaire court à sa première question, avec des réponses déjà données au besoin. */
async function openQuestionnaire(page: Page, answers: readonly Answer[] = [], position = 0) {
  const draft = { format: 1, bankVersion: 1, mode: 'short', priorities: THREE, answers: SHORT.map((_, i) => answers[i] ?? 'unanswered'), position, updatedAt: '2026-12-28T10:00:00.000Z' };
  await page.addInitScript((value) => {
    if (!window.localStorage.getItem('radar-questionnaire')) window.localStorage.setItem('radar-questionnaire', value);
  }, JSON.stringify(draft));
  await page.goto('/questionnaire/questions');
  await expect(progress(page, position + 1)).toBeVisible();
}

async function openExplanation(page: Page, trigger: Locator, questionId: string) {
  await trigger.click();
  const dialog = modal(page, questionId);
  await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused();
  await expect(dialog.getByRole('heading', { level: 3, name: msg('ui.explanation.openPoints') })).toBeVisible();
  return dialog;
}

/** Place de l'énoncé et largeur de la page : rien ne doit bouger derrière la modale. */
const layout = (page: Page) =>
  main(page).evaluate((el) => {
    const { x, width } = el.getBoundingClientRect();
    return { x, width, y: window.scrollY };
  });

test.beforeEach(async ({ page }) => {
  await servePublished(page);
});

test('la banque fictive a une infographie, une situation et des questions sans explication', () => {
  expect(SHORT.slice(0, 3).map((q) => q.id)).toEqual([WITH_INFOGRAPHIC.question, WITH_SITUATION.question, 't07-q00']);
});

test('HTML statique : ni énoncé ni contenu d’explication', async ({ request }) => {
  for (const path of ['/questionnaire/questions', '/resultats']) {
    const html = await (await request.get(path)).text();
    for (const e of EXPLANATIONS.explanations) for (const text of [e.agree.text, e.disagree.text, e.open]) expect(html).not.toContain(text);
  }
});

test.describe('questionnaire', { tag: '@parcours' }, () => {
  test('rien d’ouvert : un clic par question, aucune requête', async ({ page }) => {
    const requests = await serveExplanations(page);
    await openQuestionnaire(page);
    for (let n = 1; n <= SHORT.length; n++) {
      await expect(progress(page, n)).toBeVisible();
      await expect(link(page)).toHaveCount(n <= 2 ? 1 : 0);
      await page.locator('label').filter({ hasText: new RegExp(`^${msg('ui.likert.agree').replace('’', '.')}$`) }).click();
    }
    await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
    expect(requests).toEqual([]);
  });

  test('quatre fermetures : réponse gardée, page immobile, focus rendu au lien', async ({ page }) => {
    await serveExplanations(page);
    // Écran bas : la page défile, ce qui rend un déplacement visible.
    await page.setViewportSize({ width: 375, height: 420 });
    await openQuestionnaire(page);
    // Choisie aux flèches : enregistrée sans avancer.
    await radio(page, 'neutral').focus();
    await page.keyboard.press('ArrowDown');
    await expect(radio(page, 'agree')).toBeChecked();
    await link(page).scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 40);
    const url = page.url();
    const stored = await page.evaluate(() => window.localStorage.getItem('radar-questionnaire'));
    const closings: ((dialog: Locator) => Promise<void>)[] = [
      (d) => d.getByRole('button', { name: msg('glossary.close') }).click(),
      () => page.keyboard.press('Escape'),
      () => page.mouse.click(2, 2),
      (d) => d.getByRole('button', { name: msg('ui.explanation.back') }).click(),
    ];
    for (const close of closings) {
      await link(page).scrollIntoViewIfNeeded();
      const before = await layout(page);
      const dialog = await openExplanation(page, link(page), WITH_INFOGRAPHIC.question);
      expect(await layout(page)).toEqual(before);
      await page.mouse.move(180, 210);
      await page.mouse.wheel(0, 2000);
      await expect(dialog.getByRole('button', { name: msg('ui.explanation.back') })).toBeInViewport();
      await expect(dialog.getByRole('button', { name: msg('glossary.close') })).toBeInViewport();
      await close(dialog);
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(link(page)).toBeFocused();
      expect(await layout(page)).toEqual(before);
      await expect(radio(page, 'agree')).toBeChecked();
    }
    expect(page.url()).toBe(url);
    expect(await page.evaluate(() => window.localStorage.getItem('radar-questionnaire'))).toBe(stored);
    await expect(progress(page, 1)).toBeVisible();
  });

  test('trois ouvertures : une seule requête, la même pour toutes, et aucun évènement de mesure', async ({ page }) => {
    const requests = await serveExplanations(page);
    const events: string[] = [];
    await openQuestionnaire(page, [1, 1]);
    // Les évènements de l'étape elle-même sont partis avant la première ouverture.
    await page.waitForLoadState('networkidle');
    page.on('request', (r) => {
      if (r.url() === MEASURE_ENDPOINT) events.push(r.postData() ?? '');
    });
    for (const [i, { question }] of [WITH_INFOGRAPHIC, WITH_SITUATION, WITH_INFOGRAPHIC].entries()) {
      if (i === 1) await next(page).click();
      if (i === 2) await page.getByRole('button', { name: msg('questionnaire.questions.previous') }).click();
      const dialog = await openExplanation(page, link(page), question);
      await expect(dialog.getByRole('figure')).toHaveCount(question === WITH_INFOGRAPHIC.question ? 1 : 0);
      await dialog.getByText(msg('ui.explanation.sources'), { exact: true }).click();
      await expect(dialog).toContainText('Sources vérifiées le 20 décembre 2026');
      await page.keyboard.press('Escape');
    }
    await page.waitForLoadState('networkidle');
    expect(requests).toEqual(ONCE);
    expect(events).toEqual([]);
  });

  test('réseau coupé : énoncé lisible, « Réessayer » fonctionne au retour', async ({ page, context }) => {
    await serveExplanations(page);
    await openQuestionnaire(page);
    await page.waitForLoadState('networkidle');
    await context.setOffline(true);
    await link(page).click();
    const dialog = modal(page, WITH_INFOGRAPHIC.question);
    await expect(dialog.getByRole('alert')).toContainText(msg('ui.explanation.error'));
    await expect(dialog.getByRole('heading', { level: 2 })).toHaveText(statement(WITH_INFOGRAPHIC.question));
    await expect(dialog.getByRole('button', { name: msg('ui.explanation.back') })).toBeVisible();
    const retry = dialog.getByRole('button', { name: msg('questionnaire.retry') });
    await retry.click();
    await expect(dialog.getByRole('alert')).toBeVisible();
    await context.setOffline(false);
    await retry.click();
    await expect(dialog.getByRole('figure')).toBeVisible();
    await expect(dialog.getByRole('alert')).toHaveCount(0);
  });

  test('fichier injoignable : même message, puis l’explication', async ({ page }) => {
    await page.route('**/data/explanations.json', (route) => route.fulfill({ status: 503, body: '' }));
    await openQuestionnaire(page);
    await link(page).click();
    const dialog = modal(page, WITH_INFOGRAPHIC.question);
    await expect(dialog.getByRole('alert')).toContainText(msg('ui.explanation.error'));
    await page.unroute('**/data/explanations.json');
    await serveExplanations(page);
    await dialog.getByRole('button', { name: msg('questionnaire.retry') }).click();
    await expect(dialog.getByRole('figure')).toBeVisible();
  });

  test('bouton précédent du navigateur, modale ouverte : la question change, la page défile à nouveau', async ({ page }) => {
    await serveExplanations(page);
    await openQuestionnaire(page, [1, 1]);
    await next(page).click();
    await expect(progress(page, 2)).toBeVisible();
    await openExplanation(page, link(page), WITH_SITUATION.question);
    await page.goBack();
    await expect(progress(page, 1)).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('320 px : lien de 44 px, modale et sources sans défilement horizontal', async ({ page }) => {
    await serveExplanations(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await openQuestionnaire(page);
    expect((await link(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const dialog = await openExplanation(page, link(page), WITH_INFOGRAPHIC.question);
    await dialog.getByText(msg('ui.explanation.sources'), { exact: true }).click();
    await expectNoHorizontalScroll(page);
    const region = dialog.getByRole('region', { name: statement(WITH_INFOGRAPHIC.question) });
    expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    // Seul le contenu défile : la croix et le pied restent visibles jusqu'au bout des sources.
    await dialog.getByRole('link', { name: msg('ui.questionDetail.reportEmailLabel') }).scrollIntoViewIfNeeded();
    expect(await dialog.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
    await expect(dialog.getByRole('button', { name: msg('glossary.close') })).toBeInViewport({ ratio: 1 });
    await expect(dialog.getByRole('button', { name: msg('ui.explanation.back') })).toBeInViewport({ ratio: 1 });
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});

test.describe('résultats', { tag: '@parcours' }, () => {
  const question = WITH_INFOGRAPHIC.question;
  const row = (scope: Page | Locator) => scope.locator(`li[data-question="${question}"]`);
  const ranking = (page: Page) =>
    page
      .getByRole('list', { name: msg('ui.rankingList.label') })
      .locator(':scope > li')
      .evaluateAll((lis) => lis.map((li) => [li.getAttribute('data-candidate'), li.querySelector('[role=meter]')?.getAttribute('aria-valuenow')]));

  async function openResults(page: Page, state: ResultState) {
    await page.goto(linkFor(state));
    await expect(page.getByRole('heading', { level: 2, name: msg('results.ranking.title'), exact: true })).toBeVisible();
  }

  /** Ouvre depuis cette ligne, vérifie le pied « Fermer », puis ferme : focus rendu, adresse inchangée. */
  async function openAndClose(page: Page, line: Locator) {
    const url = page.url();
    await expect(link(line)).toHaveAccessibleDescription(statement(question));
    const dialog = await openExplanation(page, link(line), question);
    await expect(dialog.getByRole('button', { name: msg('ui.explanation.back') })).toHaveCount(0);
    await dialog.getByRole('button', { name: msg('glossary.close') }).last().click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(link(line)).toBeFocused();
    expect(page.url()).toBe(url);
  }

  test('fiche, puis comparaison : une seule requête', async ({ page }) => {
    const requests = await serveExplanations(page);
    const state = stateFor('short', THREE, cycle);
    await openResults(page, state);
    const [a, b] = expectedBoard(state).ranked.map((s) => s.candidate.id);
    await main(page).locator(`[data-open-candidate="${a}"]`).click();
    await expect(page.getByRole('heading', { level: 1, name: a })).toBeFocused();
    await openAndClose(page, row(main(page)));
    // Une question sans explication n'a pas de lien.
    await expect(link(main(page).locator('li[data-question="t07-q00"]'))).toHaveCount(0);
    await page.goBack();
    for (const id of [a, b]) await main(page).locator(`[data-compare-candidate="${id}"]`).click();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }).click();
    const group = main(page).locator('details[data-group]').filter({ hasText: /./ });
    for (const summary of await group.locator('> summary').all()) await summary.click();
    await openAndClose(page, row(main(page)));
    expect(requests).toEqual(ONCE);
  });

  test('ce qui sépare deux candidats', async ({ page }) => {
    await serveExplanations(page);
    const state = stateFor('short', THREE, cycle);
    const bank = bankOf(1);
    const priority = new Set(THREE.map((id) => bank.themes.findIndex((t) => t.id === id)));
    const { ranked } = expectedBoard(state);
    const pair = ranked.flatMap((x, i) => ranked.slice(i + 1).map((y) => [x, y] as const)).find(([x, y]) => positionGaps(bank, priority, x, y).gaps.some((g) => g.questionId === question));
    expect(pair, 'deux classés séparés par la question expliquée').toBeTruthy();
    await openResults(page, state);
    const section = main(page).locator('[data-differences]');
    await section.getByLabel(msg('results.differences.first')).selectOption(pair![0].candidate.id);
    await section.getByLabel(msg('results.differences.second')).selectOption(pair![1].candidate.id);
    await openAndClose(page, row(section));
  });

  test('ancien lien : mêmes scores et mêmes rangs, explication actuelle avec sa date', async ({ page }) => {
    await page.unroute('**/data/versions.json');
    await servePublished(page, { current: 2 });
    await serveExplanations(page);
    const state = stateFor('full', THREE, cycle, 1);
    const board = expectedBoard(state, 2);
    const expected = board.ranked.map((s) => [s.candidate.id, String(s.global!.percent)]);
    await openResults(page, state);
    expect(await ranking(page)).toEqual(expected);
    await main(page).locator(`[data-open-candidate="${expected[0]![0]}"]`).click();
    const dialog = await openExplanation(page, link(row(main(page))), question);
    await dialog.getByText(msg('ui.explanation.sources'), { exact: true }).click();
    await expect(dialog).toContainText('Sources vérifiées le 20 décembre 2026');
    await page.keyboard.press('Escape');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: msg('results.title') })).toBeVisible();
    expect(await ranking(page)).toEqual(expected);
  });

  test('bloc d’exemplarité : aucun lien', async ({ page }) => {
    await page.unroute('**/data/versions.json');
    await servePublished(page, { current: EXEMPLARITY_VERSION });
    await openResults(page, stateFor('short', THREE, () => 1, EXEMPLARITY_VERSION));
    const panel = main(page).locator('[data-exemplarity]');
    await expect(panel).toBeVisible();
    await expect(link(panel)).toHaveCount(0);
    await panel.getByRole('button', { name: new RegExp(`^(${msg('ui.exemplarityPanel.answer')}|${msg('ui.exemplarityPanel.edit')})$`) }).click();
    await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: 1, total: 7 }), { exact: true }).first()).toBeVisible();
    await expect(link(page)).toHaveCount(0);
  });
});
