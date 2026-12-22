// Exemplarité (011, US3) sur la version fictive en règles 5 : écran facultatif, rubrique, lien partagé,
// 320 px ; et sur une version en règles antérieures ou la version publiée : rien.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { decodeFragment } from '../src/core/codec/decode';
import type { Answer, Mode } from '../src/core/types';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { MEASURE_ENDPOINT } from './fixtures/measure';
import { bankOf, expectedSelection, EXEMPLARITY_VERSION as V, linkFor, msg, servePublished, stateFor } from './fixtures/published';

const FOUR = ['t01', 't04', 't07', 't10'];
const BLOCK = 7;
const main = (page: Page) => page.getByRole('main');
const panel = (page: Page) => main(page).locator('[data-exemplarity]');
const ranking = (page: Page) => main(page).locator('[data-open-candidate]').evaluateAll((els) => els.map((e) => [e.getAttribute('data-open-candidate'), e.closest('li')?.textContent]));
const N = (mode: Mode) => expectedSelection(mode, FOUR, V).items.length;
const link = (mode: Mode, political: (i: number) => Answer, block: (i: number) => Answer = () => 'unanswered') => linkFor(stateFor(mode, FOUR, (i) => (i < N(mode) ? political(i) : block(i - N(mode))), V));

const option = (page: Page, key: 'agree' | 'stronglyAgree') => page.locator('label').filter({ hasText: new RegExp(`^${msg(`ui.likert.${key}`).replace(/[’']/g, '.')}$`) });

/** Un brouillon dont seule la dernière question politique reste à traiter, pour atteindre la fin en un clic. */
async function openLastQuestion(page: Page, mode: Mode) {
  const n = N(mode);
  const draft = { format: 1, bankVersion: V, mode, priorities: FOUR, answers: [...Array(n - 1).fill(1), ...Array(BLOCK + 1).fill('unanswered')], position: n - 1, updatedAt: '2027-01-15T10:00:00.000Z', exemplarity: BLOCK };
  await page.addInitScript((value) => {
    if (!window.localStorage.getItem('radar-questionnaire')) window.localStorage.setItem('radar-questionnaire', value);
  }, JSON.stringify(draft));
  await page.goto('/questionnaire/questions');
  await expect(page.getByText(msg('questionnaire.questions.progress', { n, total: n }), { exact: true }).first()).toBeVisible();
  await option(page, 'agree').click();
  await expect(page.getByRole('heading', { level: 2, name: msg('questionnaire.exemplarity.title') })).toBeVisible();
}

const answersOf = (href: string) => {
  const decoded = decodeFragment(href.split('#')[1]!, bankOf(V));
  if (!decoded.ok) throw new Error(decoded.reason);
  return decoded.value.answers;
};

for (const mode of ['short', 'full'] as const) {
  test(`${mode} : « Voir mes résultats » ignore le bloc, faits seuls`, { tag: '@parcours' }, async ({ page }) => {
    await servePublished(page, { current: V });
    await openLastQuestion(page, mode);
    await expectNoHorizontalScroll(page);
    const results = page.getByRole('link', { name: msg('questionnaire.end.results') });
    expect(answersOf((await results.getAttribute('href'))!)).toEqual([...Array(N(mode)).fill(1), ...Array(BLOCK).fill('unanswered')]);
    await results.click();
    await expect(panel(page)).toBeVisible();
    // Le total affiché reste politique.
    await expect(main(page)).toContainText(new RegExp(`${N(mode)} réponses sur ${N(mode)} questions`));
    await expect(panel(page).locator('[data-requirement]')).toHaveCount(0);
    await expect(panel(page).getByRole('button', { name: msg('ui.exemplarityPanel.answer') })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test(`${mode} : « Répondre », puis exigences et correspondances`, { tag: '@parcours' }, async ({ page }) => {
    await servePublished(page, { current: V });
    await openLastQuestion(page, mode);
    await page.getByRole('button', { name: msg('questionnaire.exemplarity.answer'), exact: true }).click();
    for (let i = 1; i <= BLOCK; i++) {
      await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: i, total: BLOCK }), { exact: true }).first()).toBeVisible();
      await option(page, 'stronglyAgree').click();
    }
    // La dernière réponse mène droit aux résultats, et y figure.
    await expect(panel(page)).toBeVisible();
    expect(answersOf(page.url())).toEqual([...Array(N(mode)).fill(1), ...Array(BLOCK).fill(2)]);
    const c00 = panel(page).locator('[data-candidate-facts="c00"]');
    await c00.locator('summary').click();
    await expect(c00.locator('[data-requirement]')).toHaveCount(4);
    await expect(c00.locator('[data-requirement="0"]')).toContainText(/Vous avez jugé très important\s: le principe fictif 0\./);
    await expect(c00.locator('[data-requirement="0"] [data-match]')).toHaveCount(1);
    await expect(panel(page).getByRole('button', { name: msg('ui.exemplarityPanel.edit') })).toBeVisible();
  });
}

test('depuis les résultats : le bouton ouvre le bloc, le classement ne change pas', async ({ page }) => {
  await servePublished(page, { current: V });
  await page.goto(link('short', (i) => ([2, 1, -1] as const)[i % 3]!));
  await expect(panel(page)).toBeVisible();
  const before = await ranking(page);
  await panel(page).getByRole('button', { name: msg('ui.exemplarityPanel.answer') }).click();
  await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: 1, total: BLOCK }), { exact: true }).first()).toBeVisible();
  await option(page, 'stronglyAgree').click();
  await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: 2, total: BLOCK }), { exact: true }).first()).toBeVisible();
  // Le bloc peut être quitté à tout moment.
  await page.getByRole('button', { name: msg('questionnaire.exemplarity.results') }).click();
  await expect(panel(page).getByRole('button', { name: msg('ui.exemplarityPanel.edit') })).toBeVisible();
  expect(await ranking(page)).toEqual(before);
});

test('retour du navigateur depuis le bloc, puis dernières questions politiques', async ({ page }) => {
  await servePublished(page, { current: V });
  await openLastQuestion(page, 'short');
  await page.getByRole('button', { name: msg('questionnaire.exemplarity.answer'), exact: true }).click();
  await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: 1, total: BLOCK }), { exact: true }).first()).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
  await page.goBack();
  await expect(page.getByText(msg('questionnaire.questions.progress', { n: N('short'), total: N('short') }), { exact: true }).first()).toBeVisible();
});

test('accueil : questions politiques terminées, bloc ignoré : « Voir mes résultats »', async ({ page }) => {
  await servePublished(page, { current: V });
  await openLastQuestion(page, 'short');
  await page.goto('/');
  await page.getByRole('button', { name: msg('ui.resumeCard.viewResults') }).click();
  await expect(panel(page)).toBeVisible();
});

test('rubrique : présomption d’innocence, aucun fait daté, ordre alphabétique, hors du classement et du radar', async ({ page }) => {
  await servePublished(page, { current: V });
  await page.goto(link('short', () => 1));
  await expect(panel(page)).toContainText(msg('ui.exemplarityPanel.outsideScore'));
  const ids = await panel(page).locator('[data-candidate-facts]').evaluateAll((els) => els.map((e) => e.getAttribute('data-candidate-facts')));
  expect(ids).toEqual([...ids].sort());
  expect(ids).toHaveLength(22);
  const c01 = panel(page).locator('[data-candidate-facts="c01"]');
  await c01.locator('summary').click();
  await expect(c01.locator('[data-element]')).toContainText(/Présumé innocent\s: aucune condamnation définitive\./);
  await expect(panel(page).locator('[data-candidate-facts="c02"]')).toContainText('Aucun fait judiciaire relevé à la date du 12/01/2027.');
  await expect(main(page).getByRole('region', { name: msg('results.ranking.title'), exact: true })).not.toContainText(/exemplarité|judiciaire|évidence/i);
  await expect(main(page).locator('svg[data-radar]').first()).not.toContainText(/exemplarité/i);
  // Fiche : la rubrique du seul candidat ouvert.
  await main(page).locator('[data-open-candidate="c01"]').click();
  await expect(panel(page)).toHaveAttribute('data-exemplarity', 'sheet');
  await expect(panel(page)).toContainText(/Présumé innocent\s:/);
  await expect(panel(page).locator('[data-element]')).toHaveCount(1);
});

test('lien partagé dans un autre contexte : même rubrique, même classement', async ({ page, browser }) => {
  await servePublished(page, { current: V });
  await page.goto(link('full', (i) => ([2, 1, -1] as const)[i % 3]!, () => 2));
  await expect(panel(page)).toBeVisible();
  const context = await browser.newContext();
  const other = await context.newPage();
  await servePublished(other, { current: V });
  await other.goto(page.url());
  await expect(panel(other)).toBeVisible();
  expect(await panel(other).textContent()).toBe(await panel(page).textContent());
  expect(await ranking(other)).toEqual(await ranking(page));
  await context.close();
});

test('mesure : ni réponse au bloc, ni fait, ni événement de plus', async ({ page }) => {
  const bodies: { payload: { name?: string; data?: object } }[] = [];
  await page.route(MEASURE_ENDPOINT, (route) => {
    if (route.request().method() === 'POST') bodies.push(route.request().postDataJSON());
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' } });
  });
  await servePublished(page, { current: V });
  await openLastQuestion(page, 'short');
  await page.getByRole('button', { name: msg('questionnaire.exemplarity.answer'), exact: true }).click();
  for (let i = 1; i <= BLOCK; i++) {
    await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: i, total: BLOCK }), { exact: true }).first()).toBeVisible();
    await option(page, 'stronglyAgree').click();
  }
  await expect(panel(page)).toBeVisible();
  await panel(page).locator('[data-candidate-facts="c00"] summary').click();
  await expect.poll(() => bodies.length).toBe(4);
  await page.waitForTimeout(250);
  // Une page vue (sans étape ni donnée) précède chaque étape d'affichage.
  expect(bodies.map((b) => [b.payload.name, b.payload.data])).toEqual([
    [undefined, undefined],
    ['questionnaire-termine', { mode: 'court', version: V }],
    [undefined, undefined],
    ['resultats-affiches', { mode: 'court', version: V }],
  ]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`320 px, ${colorScheme} : écran facultatif, bloc, rubrique et fiche sans défilement ni violation axe`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 720 });
    const check = async () => {
      await expectNoHorizontalScroll(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => v.id)).toEqual([]);
    };
    await servePublished(page, { current: V });
    await openLastQuestion(page, 'short');
    await check();
    await page.getByRole('button', { name: msg('questionnaire.exemplarity.answer'), exact: true }).click();
    await expect(page.getByText(msg('questionnaire.exemplarity.progress', { n: 1, total: BLOCK }), { exact: true }).first()).toBeVisible();
    await check();
    await page.goto(link('short', () => 1, () => 2));
    await expect(panel(page)).toBeVisible();
    for (const id of ['c00', 'c01']) await panel(page).locator(`[data-candidate-facts="${id}"] summary`).click();
    await check();
    await main(page).locator('[data-open-candidate="c00"]').click();
    await expect(panel(page)).toHaveAttribute('data-exemplarity', 'sheet');
    await check();
  });
}

test('version sans bloc : ni écran, ni rubrique, ni mention', async ({ page }) => {
  await servePublished(page, { current: 1 });
  const state = stateFor('short', FOUR, () => 1);
  await page.goto(linkFor(state));
  await expect(main(page).locator('[data-open-candidate]').first()).toBeVisible();
  await expect(main(page)).not.toContainText(/exemplarité/i);
  await main(page).locator('[data-open-candidate]').first().click();
  await expect(main(page)).not.toContainText(/exemplarité/i);
});

test('version réellement publiée : aucune mention dans la Méthodologie', async ({ page }) => {
  await page.goto('/methodologie');
  await expect(main(page)).not.toContainText(/exemplarité/i);
  await expect(page.locator('#exemplarite')).toHaveCount(0);
});
