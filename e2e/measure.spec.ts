// Mesure sans fuite (012, US2, SC-003 ; contracts/measurement-events.md). Exige le build de test
// (`pnpm build:e2e` : hôte `localhost`, identifiant factice). La collecte est interceptée : rien
// n'atteint Umami. Chaque corps est comparé en entier à sa valeur attendue : aucun champ, aucune
// réponse, aucun sujet, score, rang ni fragment ne peut s'y glisser.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import type { Answer, Mode } from '../src/core/types';
import { linkFor, msg, servePublished, stateFor } from './fixtures/published';

const ENDPOINT = 'https://gateway.umami.is/api/send';
const WEBSITE = '00000000-0000-0000-0000-000000000000';
const FOUR = ['t01', 't04', 't07', 't10'];
/** L'accueil lit au build la version réellement publiée ; le reste du parcours, la banque fictive. */
const BUILT = (JSON.parse(readFileSync('public/data/versions.json', 'utf8')) as { current: number }).current;

type Sent = { body: unknown; headers: Record<string, string> };

/** Intercepte la collecte et relève toute requête hors du site. */
async function collect(page: Page, { abort = false } = {}) {
  const sent: Sent[] = [];
  const foreign: string[] = [];
  const errors: string[] = [];
  page.on('request', (r) => {
    const { hostname } = new URL(r.url());
    if (hostname && hostname !== 'localhost' && r.url() !== ENDPOINT) foreign.push(r.url());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    // Le navigateur signale lui-même une requête avortée : ce n'est pas une trace du site.
    if (m.type() === 'error' && m.location().url !== ENDPOINT) errors.push(m.text());
  });
  await page.route(ENDPOINT, async (route) => {
    const request = route.request();
    if (request.method() === 'POST') sent.push({ body: request.postDataJSON(), headers: await request.allHeaders() });
    if (abort) return route.abort();
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{}', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' } });
  });
  return { sent, foreign, errors };
}

const event = (name: string, url: string, mode?: 'court' | 'complet', version = 1) => ({
  type: 'event',
  payload: { website: WEBSITE, hostname: 'localhost', url, screen: '768x1024', name, data: { ...(mode ? { mode } : {}), version } },
});

/** Page vue : précède chaque étape qui est l'affichage d'une page. */
const view = (url: string) => ({ type: 'event', payload: { website: WEBSITE, hostname: 'localhost', url, screen: '768x1024' } });

const names = (sent: Sent[]) => sent.map((s) => (s.body as { payload: { name?: string } }).payload.name);

/** La séquence exacte, puis un court silence : aucun événement de trop. */
async function expectEvents(page: Page, sent: Sent[], expected: unknown[]) {
  await expect.poll(() => sent.length).toBe(expected.length);
  await page.waitForTimeout(250);
  expect(sent.map((s) => s.body)).toEqual(expected);
  for (const { headers } of sent) {
    expect(headers['cookie']).toBeUndefined();
    expect(headers['referer']).toBeUndefined();
  }
}

const label = (answer: Exclude<Answer, 'unanswered' | 'skipped'>) =>
  ({ [-2]: 'stronglyDisagree', [-1]: 'disagree', 0: 'neutral', 1: 'agree', 2: 'stronglyAgree' })[answer];
const option = (page: Page, i: number) => {
  const text = msg(`ui.likert.${label(([-2, -1, 0, 1, 2] as const)[i % 5]!)}`);
  return page.locator('label').filter({ hasText: new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });
};

async function start(page: Page, mode: Mode) {
  await page.goto('/');
  await page.getByRole('link', { name: msg('home.cta') }).click();
  for (const id of FOUR) await page.getByRole('button', { name: id, exact: true }).click();
  await page.getByRole('button', { name: msg('questionnaire.themes.continue') }).click();
  await page.getByText(msg(`ui.modeChoice.${mode}.title`), { exact: true }).click();
  await page.getByRole('button', { name: msg('questionnaire.mode.continue') }).click();
  await expect(page).toHaveURL(/\/questionnaire\/questions$/);
}

async function answer(page: Page, from: number, to: number, total: number) {
  for (let i = from; i < to; i++) {
    await expect(page.getByText(msg('questionnaire.questions.progress', { n: i + 1, total }), { exact: true }).first()).toBeVisible();
    await option(page, i).click();
  }
}

const rankingTitle = (page: Page) => page.getByRole('heading', { level: 2, name: msg('results.ranking.title'), exact: true });

async function seeResults(page: Page) {
  await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
  await page.getByRole('link', { name: msg('questionnaire.end.results') }).click();
  await expect(rankingTitle(page)).toBeVisible();
}

const funnel = (mode: 'court' | 'complet') => [
  view('/'),
  event('accueil-vu', '/', undefined, BUILT),
  event('sujets-valides', '/questionnaire'),
  event('questionnaire-commence', '/questionnaire/mode', mode),
];
const completed = (mode: 'court' | 'complet') => [
  ...funnel(mode),
  view('/questionnaire/fin'),
  event('questionnaire-termine', '/questionnaire/fin', mode),
  view('/resultats'),
  event('resultats-affiches', '/resultats', mode),
];

test.use({ viewport: { width: 1000, height: 800 } });

test.beforeEach(async ({ page }) => {
  await servePublished(page);
});

test('abandon au questionnaire : trois étapes et une page vue, rien de plus', async ({ page }) => {
  const { sent, foreign } = await collect(page);
  await start(page, 'short');
  await answer(page, 0, 3, 25);
  await expectEvents(page, sent, funnel('court'));
  expect(foreign).toEqual([]);
});

test('mode court jusqu’au partage ; le rechargement et le retour ne recomptent rien', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const { sent, foreign, errors } = await collect(page);
  await start(page, 'short');
  await answer(page, 0, 25, 25);
  await seeResults(page);
  await expectEvents(page, sent, completed('court'));

  await page.reload();
  await expect(rankingTitle(page)).toBeVisible();
  await expectEvents(page, sent, completed('court'));

  // Fiche puis retour au classement : même entrée.
  await page.locator('[data-open-candidate]').first().click();
  await page.goBack();
  await expect(rankingTitle(page)).toBeVisible();
  await expectEvents(page, sent, completed('court'));

  // Retour à l'écran de fin : entrée déjà comptée.
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
  await expectEvents(page, sent, completed('court'));
  await page.goForward();
  await expect(rankingTitle(page)).toBeVisible();

  await page.getByRole('button', { name: msg('ui.sharePanel.copy') }).click();
  await expectEvents(page, sent, [...completed('court'), event('partage', '/resultats', 'court')]);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('mode complet jusqu’aux résultats', async ({ page }) => {
  test.setTimeout(120_000);
  const { sent, foreign } = await collect(page);
  await start(page, 'full');
  await answer(page, 0, 100, 100);
  await seeResults(page);
  await expectEvents(page, sent, completed('complet'));
  expect(foreign).toEqual([]);
});

test('verdict : un événement avec le mode, e-mail sans réponse, une seule fois par affichage', async ({ page }) => {
  const { sent, foreign, errors } = await collect(page);
  const href = linkFor(stateFor('short', FOUR, () => 2));
  await page.goto(href);
  await expect(rankingTitle(page)).toBeVisible();
  const prompt = page.getByRole('region', { name: msg('ui.fairnessPrompt.question') });
  await prompt.getByRole('button', { name: msg('ui.fairnessPrompt.partly') }).click();
  const opened = event('resultats-partages-ouverts', '/resultats', 'court');
  await expectEvents(page, sent, [view('/resultats'), opened, event('verdict-en-partie', '/resultats', 'court')]);

  const mailto = (await prompt.getByRole('link', { name: msg('ui.fairnessPrompt.comment') }).getAttribute('href'))!;
  const url = new URL(mailto);
  expect(url.protocol).toBe('mailto:');
  expect([...url.searchParams.keys()]).toEqual(['subject']);
  expect(url.searchParams.get('subject')).toContain('(mode court, v1)');
  expect(mailto).not.toContain('#');
  expect(mailto).not.toContain(href.split('#')[1]);

  // Fiche puis retour : la question n'est pas reposée.
  await page.locator('[data-open-candidate]').first().click();
  await page.goBack();
  await expect(prompt.getByText(msg('ui.fairnessPrompt.thanks'))).toBeVisible();
  await expect(prompt.getByRole('button')).toHaveCount(0);
  await expectEvents(page, sent, [view('/resultats'), opened, event('verdict-en-partie', '/resultats', 'court')]);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('lien partagé : compté à part, sans rien du parcours', async ({ page }) => {
  const { sent, foreign } = await collect(page);
  const href = linkFor(stateFor('full', FOUR, () => 2));
  await page.goto(href);
  await expect(rankingTitle(page)).toBeVisible();
  await expectEvents(page, sent, [view('/resultats'), event('resultats-partages-ouverts', '/resultats', 'complet')]);
  expect(JSON.stringify(sent.map((s) => s.body))).not.toContain(href.split('#')[1]);
  expect(foreign).toEqual([]);
});

// 015, FR-003 et SC-008 : le parcours de la section ne provoque aucune requête, d'aucune sorte.
test('place parmi les candidats : ni événement, ni requête, ni changement d’adresse', async ({ page }) => {
  // Rendu logiciel de la scène en CI : plusieurs vues à la suite.
  test.slow();
  const { sent, foreign, errors } = await collect(page);
  await page.goto(linkFor(stateFor('full', FOUR, (i) => ([-2, -1, 0, 1, 2] as const)[i % 5]!)));
  const section = page.getByRole('region', { name: msg('ui.place.title') });
  await expect(section).toBeVisible();
  const opened = [view('/resultats'), event('resultats-partages-ouverts', '/resultats', 'complet')];
  await expectEvents(page, sent, opened);
  await section.scrollIntoViewIfNeeded();
  // La scène se télécharge à l'approche de la section, depuis le site ; ensuite, plus aucune requête.
  await expect(section.locator('canvas')).toBeVisible();
  await page.waitForLoadState('networkidle');

  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));
  const place = () => page.evaluate(() => ({ href: window.location.href, state: JSON.stringify(window.history.state), length: window.history.length, stored: JSON.stringify([{ ...localStorage }, { ...sessionStorage }]) }));
  const before = await place();
  const candidates = section.locator('[data-place-candidate]');
  await candidates.nth(3).click();
  await expect(candidates.nth(3)).toHaveAttribute('aria-pressed', 'true');
  await candidates.nth(0).click();
  await expect(candidates.nth(0)).toHaveAttribute('aria-pressed', 'false');
  await section.getByText(msg('ui.radarChart.showTable')).click();
  await expect(section.getByRole('table')).toBeVisible();
  await section.locator('[data-place-rotate="left"]').click();
  // Fiche : ouverte, remplacée, fermée.
  await section.locator('[data-place-point][tabindex="0"]').focus();
  await page.keyboard.press('Enter');
  await candidates.nth(0).click();
  await expect(section.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(section.getByRole('dialog')).toHaveCount(0);
  // Sujets croisés : un, deux, trois, puis retour.
  const subjects = section.locator('[data-place-subject]');
  for (const i of [0, 5, 9]) {
    await subjects.nth(i).click();
    await expect(subjects.nth(i)).toHaveAttribute('aria-pressed', 'true');
  }
  await section.getByText(msg('ui.positionTable.show')).click();
  await section.locator('[data-place-open]:visible').first().click();
  await expect(section.getByRole('dialog')).toBeVisible();
  await section.locator('[data-place-view="top"]').click();
  await expect(section.locator('svg[data-radar]:visible')).toHaveCount(1);
  await section.locator('[data-place-view="column"]').click();
  await expect(section.locator('canvas')).toBeVisible();
  await expectEvents(page, sent, opened);
  expect(requests).toEqual([]);
  expect(await place()).toEqual(before);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

for (const signal of ['doNotTrack', 'globalPrivacyControl'] as const) {
  test(`${signal} : aucune requête, parcours identique`, async ({ page }) => {
    await page.addInitScript((name) => {
      Object.defineProperty(navigator, name, { value: name === 'doNotTrack' ? '1' : true, configurable: true });
    }, signal);
    const { sent, errors } = await collect(page);
    await start(page, 'short');
    await answer(page, 0, 25, 25);
    await seeResults(page);
    await page.waitForTimeout(250);
    expect(sent).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('mesure bloquée : tunnel complet, sans nouvel essai ni erreur du site', async ({ page }) => {
  const { sent, errors } = await collect(page, { abort: true });
  await start(page, 'short');
  await answer(page, 0, 25, 25);
  await seeResults(page);
  await expect.poll(() => names(sent)).toEqual(names(completed('court').map((body) => ({ body, headers: {} }))));
  await page.waitForTimeout(250);
  expect(sent).toHaveLength(8);
  expect(errors).toEqual([]);
});
