// Résultats, partage et liens (spec 005, quickstart § 2) contre l'export statique, avec la banque
// fictive à deux versions servie par interception de route (R11). Les liens sont fabriqués par le
// codec du cœur et les chiffres attendus calculés par le cœur avec la seule version du lien.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { decodeFragment } from '../src/core/codec/decode';
import { decodeBase64Url, encodeBase64Url } from '../src/core/codec/base64url';
import { answerToCode } from '../src/core/codec/bits';
import { buildPayload } from '../src/core/codec/payload';
import type { CandidateScore } from '../src/core/score/types';
import { subjectScores } from '../src/core/score/themes';
import { positionGaps } from '../src/core/summary/gaps';
import { unrankedReason } from '../src/core/summary/reason';
import { candidateSummary } from '../src/core/summary/summary';
import { rankingTightness, TIGHT_RANKING_POINTS } from '../src/core/summary/tightness';
import type { Answer, Mode, ResultState } from '../src/core/types';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { isCleanMeasureRequest } from './fixtures/measure';
import { ADDED_IN_V2, bankOf, detail, expectedBoard, expectedSelection, linkFor, msg, rawMsg, servePublished, stateFor, WITHDRAWN_IN_V2 } from './fixtures/published';

const KEY = 'radar-questionnaire';
const FOUR = ['t01', 't04', 't07', 't10'];
const THREE = ['t02', 't05', 't08'];
const FIVE = ['t00', 't03', 't06', 't09', 't12'];

const cycle = (i: number): Exclude<Answer, 'unanswered'> => ([-2, -1, 0, 1, 2] as const)[i % 5]!;
const withSkips = (i: number): Exclude<Answer, 'unanswered'> => (i % 7 === 3 ? 'skipped' : cycle(i));

const LIKERT: Record<Exclude<Answer, 'unanswered'>, string> = {
  [-2]: msg('ui.likert.stronglyDisagree'),
  [-1]: msg('ui.likert.disagree'),
  0: msg('ui.likert.neutral'),
  1: msg('ui.likert.agree'),
  2: msg('ui.likert.stronglyAgree'),
  skipped: msg('ui.likert.skip'),
};
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const option = (page: Page, answer: Exclude<Answer, 'unanswered'>) => page.locator('label').filter({ hasText: new RegExp(`^${escape(LIKERT[answer])}$`) });
const progress = (page: Page, n: number, total: number) => page.getByText(msg('questionnaire.questions.progress', { n, total }), { exact: true }).first();

const main = (page: Page) => page.getByRole('main');
const rankingList = (page: Page) => page.getByRole('list', { name: msg('ui.rankingList.label') });
const rankingItems = (page: Page) => rankingList(page).locator(':scope > li');
const insufficientSection = (page: Page) => page.getByRole('region', { name: msg('results.insufficient.title') });
const resultsHeading = (page: Page) => page.getByRole('heading', { level: 1, name: msg('results.title') });

/** Attend la fin du chargement : le titre « Vos résultats » s'affiche aussi pendant le calcul. */
async function resultsShown(page: Page) {
  await expect(resultsHeading(page)).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: msg('results.ranking.title'), exact: true })).toBeVisible();
}

async function openResults(page: Page, state: ResultState) {
  await page.goto(linkFor(state));
  await resultsShown(page);
  await expectNoHorizontalScroll(page);
}

/** Classement affiché : identifiant, rang, ex æquo, pourcentage, bande, mention de retrait. */
async function displayedRanking(page: Page) {
  const items = await rankingItems(page).all();
  return Promise.all(
    items.map(async (li) => ({
      id: await li.getAttribute('data-candidate'),
      text: (await li.innerText()).replace(/\s+/g, ' '),
      percent: Number(await li.getByRole('meter').getAttribute('aria-valuenow')),
    })),
  );
}

async function displayedInsufficient(page: Page) {
  if ((await insufficientSection(page).count()) === 0) return [];
  return insufficientSection(page)
    .locator('li[data-candidate]')
    .evaluateAll((lis) => lis.map((li) => ({ id: li.getAttribute('data-candidate'), text: (li as HTMLElement).innerText.replace(/\s+/g, ' ') })));
}

/** Le classement affiché correspond exactement à celui du cœur (SC-001, FR-002 à FR-004). */
async function expectBoard(page: Page, state: ResultState, current = state.bankVersion) {
  const board = expectedBoard(state, current);
  const shown = await displayedRanking(page);
  expect(shown.map((r) => r.id)).toEqual(board.ranked.map((s) => s.candidate.id));
  board.ranked.forEach((s, i) => {
    const row = shown[i]!;
    expect(row.percent).toBe(s.global!.percent);
    expect(row.text).toContain(`Rang ${s.rank}`);
    expect(row.text).toContain(msg(`results.band.${s.band}`));
    const tied = board.ranked.some((o) => o !== s && o.rank === s.rank);
    expect(row.text.includes(msg('ui.rankingList.tied')), `${s.candidate.id} ex æquo`).toBe(tied);
  });
  const insufficient = await displayedInsufficient(page);
  // Ordre alphabétique des non classés, quel que soit celui du jeu publié (017).
  const collator = new Intl.Collator('fr');
  expect(insufficient.map((r) => r.id)).toEqual([...board.insufficient].sort((a, b) => collator.compare(a.candidate.name, b.candidate.name)).map((s) => s.candidate.id));
  return board;
}

const candidateItem = (page: Page, id: string) => main(page).locator(`li[data-candidate="${id}"]`);
const subjectButton = (page: Page, id: string, subjectId: string) => candidateItem(page, id).locator(`[data-open-subject="${subjectId}"]`);
const groupTitle = (page: Page, subjectId: string) => page.locator(`[data-group="${subjectId}"] > h3`);

/** Résumé attendu d'un candidat, calculé par le cœur (017). */
function expectedSummary(state: ResultState, score: CandidateScore) {
  const bank = bankOf(state.bankVersion);
  return candidateSummary(subjectScores(bank, new Set(state.priorities.map((id) => bank.themeIndexById.get(id)!)), score.questions));
}

/** Écarts attendus entre deux candidats, calculés par le cœur (017). */
function expectedGaps(state: ResultState, a: CandidateScore, b: CandidateScore) {
  const bank = bankOf(state.bankVersion);
  return positionGaps(bank, new Set(state.priorities.map((id) => bank.themeIndexById.get(id)!)), a, b);
}

const differences = (page: Page) => page.locator('[data-differences]');
const firstChoice = (page: Page) => differences(page).getByRole('combobox', { name: msg('results.differences.first') });
const secondChoice = (page: Page) => differences(page).getByRole('combobox', { name: msg('results.differences.second') });

/** Chemins des fichiers de sources demandés, dans l'ordre des requêtes. */
function watchDetails(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/candidates/')) requests.push(new URL(r.url()).pathname);
  });
  return requests;
}
const detailPath = (id: string, version = 1) => `/data/versions/${version}/candidates/${id}.json`;
/** Un fichier par candidat de la version, dans l'ordre du jeu (017, R9). */
const allDetailPaths = (version = 1) => bankOf(version).candidates.map((c) => detailPath(c.id, version));

/** Sur téléphone, les autres sujets s'ouvrent d'un geste ; ailleurs, le bouton est absent. */
async function expandSummary(item: Locator) {
  const more = item.getByRole('button', { name: new RegExp(`^${msg('ui.subjectSummary.more')}`) });
  if (await more.isVisible()) await more.click();
}

/** Sujets écrits dans le résumé d'un candidat : liste, sujet, pourcentage, nombre de questions. */
async function displayedSummary(item: Locator) {
  return item.locator('[data-subjects] [data-open-subject]').evaluateAll((buttons) =>
    buttons.map((b) => ({ list: b.closest('[data-subjects]')!.getAttribute('data-subjects'), id: b.getAttribute('data-open-subject'), text: b.querySelector<HTMLElement>('[aria-hidden]')!.innerText.replace(/\s+/g, ' ').trim() })),
  );
}
const questions = (n: number) => `${n} ${n === 1 ? 'question' : 'questions'}`;

test.beforeEach(async ({ page }) => {
  await servePublished(page);
});

test.describe('US1 — consulter mon classement', () => {
  test('4 sujets, mode court : sujets rappelés, ordre, pourcentages, bandes et ex æquo du cœur', { tag: '@parcours' }, async ({ page }) => {
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    await expect(page.getByRole('list', { name: msg('ui.resultsHeader.priorities') }).first().getByRole('listitem')).toHaveText(FOUR);
    await expect(main(page)).toContainText('Mode court · 25 réponses sur 25 questions');
    await expectBoard(page, state);
  });

  test('ex æquo : rang partagé et mention en texte', async ({ page }) => {
    // Toutes les réponses neutres : de nombreux candidats partagent le même pourcentage tronqué.
    const state = stateFor('short', THREE, () => 0);
    const board = expectedBoard(state);
    expect(board.ranked.some((s, i) => board.ranked.some((o, j) => j !== i && o.rank === s.rank)), 'la fixture produit des ex æquo').toBe(true);
    await openResults(page, state);
    await expectBoard(page, state);
    await expect(rankingList(page).getByText(msg('ui.rankingList.tied')).first()).toBeVisible();
  });

  test('données insuffisantes : section distincte, raison et part connue', { tag: '@parcours' }, async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    const state = stateFor('short', FOUR, cycle, 2);
    await openResults(page, state);
    const board = await expectBoard(page, state);
    const added = board.insufficient.find((s) => s.candidate.id === ADDED_IN_V2)!;
    expect(added, 'c22 est en données insuffisantes').toBeTruthy();
    const reason = unrankedReason(added)!;
    if (reason.kind !== 'too-few-positions') throw new Error('c22 a trop peu de positions connues');
    const item = insufficientSection(page).locator(`li[data-candidate="${ADDED_IN_V2}"]`);
    await expect(item).toContainText(msg('ui.insufficientList.status'));
    await expect(item).toContainText(`Nous connaissons ${reason.known} de ses positions sur vos ${board.answeredCount} réponses. Il en faudrait ${reason.required}.`);
    await expect(item).toContainText(msg('ui.insufficientList.coverage', { percent: 0 }));
  });

  test('aucun classable : message explicite et « Répondre à davantage de questions »', async ({ page }) => {
    const state = stateFor('short', FOUR, (i) => (i < 3 ? 1 : 'unanswered'));
    expect(expectedBoard(state).ranked).toHaveLength(0);
    await page.goto(linkFor(state));
    await expect(main(page).getByText(msg('results.ranking.noneTitle'))).toBeVisible();
    await expect(rankingList(page)).toHaveCount(0);
    await expect(main(page).getByRole('button', { name: msg('results.ranking.answerMore') })).toBeVisible();
    await expect(insufficientSection(page).locator('li[data-candidate]')).toHaveCount(22);
    await expect(insufficientSection(page).locator('li[data-candidate]').first()).toContainText('sur vos 3 réponses');
  });

  test('phrase de plafonnement et lien Méthodologie', async ({ page }) => {
    await openResults(page, stateFor('short', FOUR, cycle));
    await expect(main(page)).toContainText(msg('results.header.cap'));
    await expect(main(page).getByRole('link', { name: msg('results.header.methodology') }).first()).toHaveAttribute('href', '/methodologie#calcul');
  });

  test('HTML statique sans résultat : titre générique et chargement', async ({ request }) => {
    const html = await (await request.get('/resultats')).text();
    expect(html).toContain(msg('results.loading'));
    // Aucun élément de classement rendu (le catalogue de messages embarqué contient des exemples chiffrés).
    expect(html).not.toContain('role="meter"');
    expect(html).not.toContain('data-candidate');
    expect(html).not.toContain(`aria-label="${msg('ui.rankingList.label')}"`);
    expect(html).toContain(`<meta property="og:title" content="${rawMsg('results.meta.title')}"`);
  });

  test('320 px : aucun défilement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await openResults(page, stateFor('short', FIVE, withSkips));
    await expectNoHorizontalScroll(page);
  });
});

test.describe('US2 — partager et rouvrir', () => {
  test('copie : lien exact dans le presse-papiers, sans query string, annonce « Lien copié »', { tag: '@parcours' }, async ({ page, context, baseURL }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const state = stateFor('full', FOUR, withSkips);
    await page.goto(`${linkFor(state).replace('#', '?x=1#')}`);
    await expect(resultsHeading(page)).toBeVisible();
    await page.getByRole('button', { name: msg('ui.sharePanel.copy') }).click();
    await expect(main(page).getByText(msg('ui.sharePanel.copied'))).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe(`${baseURL}${linkFor(state)}`);
    expect(copied).not.toContain('?');
    expect(copied.split('#')[1]!.length).toBeLessThanOrEqual(64);
  });

  test('longueur du fragment : ≤ 64 en complet, ≤ 32 en court (SC-004)', () => {
    for (const priorities of [THREE, FOUR, FIVE]) {
      expect(linkFor(stateFor('full', priorities, withSkips)).split('#')[1]!.length).toBeLessThanOrEqual(64);
      expect(linkFor(stateFor('short', priorities, withSkips)).split('#')[1]!.length).toBeLessThanOrEqual(32);
    }
  });

  for (const mode of ['short', 'full'] as Mode[]) {
    for (const priorities of [THREE, FOUR, FIVE]) {
      test(`réouverture dans un navigateur vierge : ${mode}, ${priorities.length} sujets (SC-002)`, { tag: '@parcours' }, async ({ page, browser }) => {
        const state = stateFor(mode, priorities, withSkips);
        await openResults(page, state);
        const first = { ranking: await displayedRanking(page), insufficient: await displayedInsufficient(page), header: await page.locator('header').first().innerText() };
        const fresh = await browser.newContext();
        const other = await fresh.newPage();
        await servePublished(other);
        await openResults(other, state);
        expect(await displayedRanking(other)).toEqual(first.ranking);
        expect(await displayedInsufficient(other)).toEqual(first.insufficient);
        expect(await other.locator('header').first().innerText()).toBe(first.header);
        await fresh.close();
      });
    }
  }

  test('presse-papiers refusé : champ en lecture seule sélectionné avec le lien', async ({ page, baseURL }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new DOMException('refusé', 'NotAllowedError')) }, configurable: true });
    });
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    await page.getByRole('button', { name: msg('ui.sharePanel.copy') }).click();
    const field = page.getByRole('textbox', { name: msg('ui.sharePanel.manualLabel') });
    await expect(field).toHaveValue(`${baseURL}${linkFor(state)}`);
    await expect(field).toHaveAttribute('readonly', '');
    await expect(field).toBeFocused();
    await expect(main(page)).toContainText(msg('ui.sharePanel.manualHint'));
  });

  test('aperçu générique identique pour deux liens différents (FR-029)', async ({ page }) => {
    const metas = [];
    for (const state of [stateFor('short', FOUR, cycle), stateFor('full', THREE, () => 2)]) {
      await openResults(page, state);
      metas.push(
        await page.evaluate(() => ({
          title: document.title,
          og: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
          description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
        })),
      );
      await expect(main(page)).toContainText(msg('results.meta.description'));
    }
    expect(metas[0]).toEqual(metas[1]);
    expect(metas[0]!.og).toBe(rawMsg('results.meta.title'));
    expect(JSON.stringify(metas[0])).not.toMatch(/c\d\d|t\d\d|%/);
  });

  test('modifier mes réponses sans brouillon : questionnaire pré-rempli, nouveau lien, l’ancien inchangé (SC-011)', async ({ page }) => {
    test.setTimeout(90_000);
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    const before = await displayedRanking(page);
    await main(page).getByRole('button', { name: msg('results.modify.action') }).click();
    await expect(page).toHaveURL(/\/questionnaire\/questions$/);
    await expect(progress(page, 1, 25)).toBeVisible();
    await expect(page.getByRole('radio', { name: LIKERT[cycle(0)], exact: true })).toBeChecked();
    // Chaque réponse est remplacée par la valeur suivante du cycle (clic ⇒ enregistrement et avance).
    for (let i = 0; i < 25; i++) {
      await expect(progress(page, i + 1, 25)).toBeVisible();
      await option(page, cycle(i + 1)).click();
    }
    await expect(page.getByRole('heading', { level: 1, name: msg('questionnaire.end.title') })).toBeVisible();
    const href = await page.getByRole('link', { name: msg('questionnaire.end.results') }).getAttribute('href');
    expect(href).not.toBe(linkFor(state));
    const decoded = decodeFragment(href!.split('#')[1]!, bankOf(1));
    expect(decoded.ok && decoded.value.answers).toEqual(Array.from({ length: 25 }, (_, i) => cycle(i + 1)));
    await page.getByRole('link', { name: msg('questionnaire.end.results') }).click();
    await resultsShown(page);
    await expectBoard(page, { ...state, answers: Array.from({ length: 25 }, (_, i) => cycle(i + 1)) });
    await openResults(page, state);
    expect(await displayedRanking(page)).toEqual(before);
  });

  test('modifier sans stockage disponible : questionnaire pré-rempli, avertissement de la 004', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('refusé', 'QuotaExceededError');
      };
    });
    await openResults(page, stateFor('short', FOUR, cycle));
    await main(page).getByRole('button', { name: msg('results.modify.action') }).click();
    await expect(page).toHaveURL(/\/questionnaire\/questions$/);
    await expect(progress(page, 1, 25)).toBeVisible();
    await expect(page.getByRole('radio', { name: LIKERT[cycle(0)], exact: true })).toBeChecked();
    await option(page, 2).click();
    await expect(page.getByText(msg('questionnaire.questions.storageUnavailable'))).toBeVisible();
  });

  test('modifier avec un autre brouillon : confirmation, refus ⇒ brouillon intact et résultats affichés', async ({ page }) => {
    const other = { format: 1, bankVersion: 1, mode: 'short', priorities: THREE, answers: Array.from({ length: 25 }, (_, i) => (i < 4 ? 2 : 'unanswered')), position: 4, updatedAt: '2026-11-08T17:42:10.000Z' };
    await page.goto('/');
    await page.evaluate(([key, value]) => window.localStorage.setItem(key!, value!), [KEY, JSON.stringify(other)]);
    await openResults(page, stateFor('short', FOUR, cycle));
    await main(page).getByRole('button', { name: msg('results.modify.action') }).click();
    const dialog = page.getByRole('dialog', { name: msg('results.modify.confirm.title') });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: msg('results.modify.confirm.cancel') }).click();
    await expect(dialog).toBeHidden();
    await expect(resultsHeading(page)).toBeVisible();
    expect(JSON.parse((await page.evaluate((key) => window.localStorage.getItem(key), KEY))!)).toEqual(other);
    // Accepter remplace le brouillon et ouvre le questionnaire.
    await main(page).getByRole('button', { name: msg('results.modify.action') }).click();
    await page.getByRole('dialog').getByRole('button', { name: msg('results.modify.confirm.confirm') }).click();
    await expect(page).toHaveURL(/\/questionnaire\/questions$/);
    const stored = JSON.parse((await page.evaluate((key) => window.localStorage.getItem(key), KEY))!);
    expect(stored.priorities).toEqual(FOUR);
  });
});

test.describe('US3 — liens invalides, anciens ou absents', () => {
  const valid = () => linkFor(stateFor('short', FOUR, cycle));

  const corrupted: Array<[string, () => string]> = [
    ['caractère supprimé', () => valid().slice(0, -1)],
    ['caractère altéré', () => {
      // Caractère au milieu des réponses (l'en-tête reste valide) : la somme de contrôle échoue.
      const href = valid();
      const i = href.length - 6;
      return `${href.slice(0, i)}${href[i] === 'A' ? 'B' : 'A'}${href.slice(i + 1)}`;
    }],
    [
      'CRC faux',
      () => {
        const href = valid();
        const bytes = decodeBase64Url(href.split('#1.')[1]!)!;
        bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 0xff;
        return `/resultats#1.${encodeBase64Url(bytes)}`;
      },
    ],
    ['2 sujets', () => `/resultats#1.${encodeBase64Url(buildPayload(1, 'short', [1, 4], Array.from({ length: 25 }, () => answerToCode(1))))}`],
    ['10 000 caractères', () => `/resultats#1.${'A'.repeat(10_000)}`],
  ];

  for (const [name, href] of corrupted) {
    test(`lien invalide (${name}) : message en alerte, aucun chiffre ni nom`, async ({ page }) => {
      await page.goto(href());
      const alert = main(page).getByRole('alert');
      await expect(alert).toContainText(msg('results.invalid.title'));
      await expect(alert).toContainText(msg('results.invalid.body'));
      await expect(main(page)).not.toContainText('%');
      await expect(main(page)).not.toContainText(/c\d\d/);
      await expect(main(page).getByRole('link', { name: msg('results.invalid.start') })).toHaveAttribute('href', '/questionnaire');
    });
  }

  test('lien v1 alors que v2 est courante : avertissement daté, chiffres de v1, « n’est plus candidat »', async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    const state = stateFor('short', FOUR, cycle, 1);
    await openResults(page, state);
    const notice = main(page).getByRole('status').filter({ hasText: msg('results.prior.title') });
    await expect(notice).toContainText(msg('results.prior.warning', { date: '08/11/2026' }));
    await expect(notice).toContainText('1 candidat de ces résultats ne se présente plus');
    await expect(notice.getByRole('button', { name: msg('results.prior.redo') })).toBeVisible();
    await expect(notice.getByRole('link', { name: msg('results.prior.methodology') })).toHaveAttribute('href', '/methodologie#calcul');
    await expectBoard(page, state, 2);
    const withdrawn = main(page).locator(`li[data-candidate="${WITHDRAWN_IN_V2}"]`);
    await expect(withdrawn).toContainText(msg('results.withdrawn'));
    await expect(main(page).locator(`li[data-candidate="${ADDED_IN_V2}"]`)).toHaveCount(0);
  });

  test('320 px : avertissement de version et « aucun classable » sans défilement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    await openResults(page, stateFor('short', FOUR, cycle, 1));
    await expectNoHorizontalScroll(page);
    await page.goto(linkFor(stateFor('short', FOUR, (i) => (i < 3 ? 1 : 'unanswered'), 2)));
    await expect(main(page).getByText(msg('results.ranking.noneTitle'))).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test('« Refaire avec les données actuelles » : questionnaire v2, réponses reportées par identifiant', async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    const state = stateFor('short', FOUR, cycle, 1);
    await openResults(page, state);
    await main(page).getByRole('button', { name: msg('results.prior.redo') }).click();
    await expect(page).toHaveURL(/\/questionnaire\/questions$/);
    const stored = JSON.parse((await page.evaluate((key) => window.localStorage.getItem(key), KEY))!);
    expect(stored.bankVersion).toBe(2);
    expect(stored.priorities).toEqual(FOUR);
    expect(stored.answers.filter((a: Answer) => a !== 'unanswered').length).toBeGreaterThan(0);
  });

  test('lien d’une version inconnue : invitation à recharger, fragment conservé', async ({ page }) => {
    const href = linkFor(stateFor('short', FOUR, cycle, 3));
    await page.goto(href);
    await expect(main(page)).toContainText(msg('results.unknownVersion.title'));
    await expect(main(page).getByRole('button', { name: msg('results.unknownVersion.reload') })).toBeVisible();
    await expect(main(page)).not.toContainText('%');
    expect(new URL(page.url()).hash).toBe(`#${href.split('#')[1]}`);
  });

  test('sans fragment : invitation à commencer ; carte de reprise s’il existe un brouillon', async ({ page }) => {
    await page.goto('/resultats');
    await expect(page.getByRole('heading', { level: 1, name: msg('results.empty.title') })).toBeVisible();
    await expect(main(page).getByRole('link', { name: msg('results.empty.start') })).toHaveAttribute('href', '/questionnaire');
    const draft = { format: 1, bankVersion: 1, mode: 'short', priorities: FOUR, answers: Array.from({ length: 25 }, (_, i) => (i < 3 ? 1 : 'unanswered')), position: 3, updatedAt: '2026-11-08T17:42:10.000Z' };
    await page.evaluate(([key, value]) => window.localStorage.setItem(key!, value!), [KEY, JSON.stringify(draft)]);
    await page.reload();
    await expect(main(page).getByText(msg('ui.resumeCard.title'))).toBeVisible();
    await expect(main(page).getByRole('button', { name: msg('ui.resumeCard.resume') })).toBeVisible();
  });
});

test.describe('US4 — fiche d’un candidat', { tag: '@parcours' }, () => {
  test('fiche classée : thèmes, détail par question, sources, passées, non répondues ; détail chargé à l’ouverture', async ({ page }) => {
    const detailRequests: string[] = [];
    page.on('request', (r) => {
      if (r.url().includes('/candidates/')) detailRequests.push(new URL(r.url()).pathname);
    });
    const state = stateFor('full', FOUR, (i) => (i >= 95 ? 'unanswered' : withSkips(i)));
    await openResults(page, state);
    const url = page.url();
    expect(detailRequests).toEqual([]);
    const first = expectedBoard(state).ranked[0]!.candidate.id;
    await rankingItems(page).first().getByRole('button', { name: `${msg('ui.rankingList.open')} de ${first}` }).click();
    await expect(page.getByRole('heading', { level: 1, name: first })).toBeFocused();
    expect(page.url()).toBe(url);
    // Thèmes : sujets clés d'abord, distingués en texte.
    const themes = page.getByRole('list', { name: msg('results.candidate.themes') }).locator(':scope > li');
    await expect(themes).toHaveCount(16);
    for (let i = 0; i < 4; i++) await expect(themes.nth(i)).toContainText(`Sujet clé : ${FOUR[i]}`);
    await expect(themes.nth(4)).not.toContainText('Sujet clé');
    // Une ligne de question connue : réponse, position, palier, badge, citation et lien source.
    await expect(page.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
    const known = page.locator('li[data-question]').filter({ has: page.getByRole('link') }).first();
    await expect(known).toContainText(msg('ui.questionDetail.yourAnswer'));
    await expect(known).toContainText(msg('ui.questionDetail.agreement'));
    await expect(known).toContainText(`Citation de ${first}`);
    const link = known.locator('a[href^="https://exemple.invalid/"]');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('href', new RegExp(`^https://exemple\\.invalid/${first}/`));
    // Position inconnue : mention du calcul.
    await expect(page.getByText(msg('ui.questionDetail.unknownNote')).first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: msg('results.candidate.skipped') })).toBeVisible();
    await expect(main(page)).toContainText('5 questions non répondues');
    expect(detailRequests).toEqual([`/data/versions/1/candidates/${first}.json`]);
    // Retour : classement, focus sur l'entrée quittée, adresse inchangée.
    await page.goBack();
    await expect(resultsHeading(page)).toBeVisible();
    await expect(page.locator(`[data-open-candidate="${first}"]`)).toBeFocused();
    expect(page.url()).toBe(url);
  });

  test('mode court : ligne « Autres sujets »', async ({ page }) => {
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    await rankingItems(page).first().locator('[data-open-candidate]').click();
    const themes = page.getByRole('list', { name: msg('results.candidate.themes') }).locator(':scope > li');
    await expect(themes).toHaveCount(5);
    await expect(themes.last()).toContainText(msg('ui.themeScoreList.others'));
    // Les sujets réunis dans cette ligne sont détaillés un par un (017).
    await expect(themes.last().getByRole('listitem')).toHaveCount(bankOf(1).themes.length - FOUR.length);
  });

  test('fiche d’un candidat en données insuffisantes : ni rang ni score global', async ({ page }) => {
    const state = stateFor('short', FOUR, (i) => (i < 3 ? 1 : 'unanswered'));
    await page.goto(linkFor(state));
    await insufficientSection(page).locator('[data-open-candidate]').first().click();
    await expect(main(page)).toContainText(msg('results.candidate.insufficient'));
    await expect(main(page)).not.toContainText('Rang ');
  });

  test('bouton « Retour au classement » de la fiche', async ({ page }) => {
    await openResults(page, stateFor('short', FOUR, cycle));
    await rankingItems(page).nth(2).locator('[data-open-candidate]').click();
    await page.getByRole('button', { name: msg('results.candidate.back') }).first().click();
    await expect(resultsHeading(page)).toBeVisible();
  });
});

test.describe('017 — résumé par candidat', { tag: '@parcours' }, () => {
  for (const mode of ['short', 'full'] as Mode[]) {
    test(`${mode} : résumé égal au cœur et à la fiche pour trois candidats (SC-001)`, async ({ page }) => {
      const state = stateFor(mode, FOUR, withSkips);
      const { ranked } = expectedBoard(state);
      await openResults(page, state);
      for (const score of [ranked[0]!, ranked[Math.floor(ranked.length / 2)]!, ranked.at(-1)!]) {
        const id = score.candidate.id;
        const summary = expectedSummary(state, score);
        const lines = (['priorities', 'most', 'least'] as const).flatMap((list) =>
          summary[list].map((s) => ({ list, id: s.themeId, text: s.score ? `${s.themeId} ${s.score.percent} % ${questions(s.count)}` : `${s.themeId} ${msg('ui.themeScoreList.undefined')}` })),
        );
        await expandSummary(candidateItem(page, id));
        expect(await displayedSummary(candidateItem(page, id))).toEqual(lines);
        await page.locator(`[data-open-candidate="${id}"]`).click();
        const scores = page.getByRole('list', { name: msg('results.candidate.themes') });
        for (const s of [...summary.priorities, ...summary.most, ...summary.least]) {
          const line = scores.locator(`[data-theme="${s.themeId}"], [data-subject="${s.themeId}"]`);
          await expect(line).toContainText(s.score ? `${s.score.percent} %` : msg('ui.themeScoreList.undefined'));
          await expect(line).toContainText(new RegExp(`${s.count} positions? connues? sur`));
          await expect(groupTitle(page, s.themeId)).toBeVisible();
        }
        await page.goBack();
        await resultsShown(page);
      }
      await expectNoHorizontalScroll(page);
    });

    test(`${mode} : un sujet ouvre ses questions, le retour rend le focus au sujet, adresse inchangée`, async ({ page }) => {
      const state = stateFor(mode, FOUR, cycle);
      await openResults(page, state);
      const url = page.url();
      const id = expectedBoard(state).ranked[1]!.candidate.id;
      await subjectButton(page, id, FOUR[2]!).click();
      await expect(page.getByRole('heading', { level: 1, name: id })).toBeVisible();
      await expect(groupTitle(page, FOUR[2]!)).toBeFocused();
      await expect(page.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      await expect(groupTitle(page, FOUR[2]!)).toBeInViewport();
      expect(page.url()).toBe(url);
      await page.goBack();
      await expect(subjectButton(page, id, FOUR[2]!)).toBeFocused();
      expect(page.url()).toBe(url);
    });

    test(`${mode} : une question qui compte aussi dans un autre sujet y est signalée et accessible`, async ({ page }) => {
      const state = stateFor(mode, FOUR, cycle);
      const bank = bankOf(1);
      const shared = expectedSelection(mode, FOUR).items.map((item) => item.question).filter((q) => q.themeIndices.length === 2);
      expect(shared.length, 'la sélection contient une question à deux sujets').toBeGreaterThan(0);
      const question = shared[0]!;
      const [first, second] = question.themeIndices.map((i) => bank.themes[i]!.id);
      await openResults(page, state);
      const url = page.url();
      await rankingItems(page).first().locator('[data-open-candidate]').click();
      await expect(page.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      const row = page.locator(`li[data-question="${question.id}"]`);
      await expect(row).toHaveCount(1);
      await expect(page.locator(`[data-group="${first}"]`).locator(row)).toHaveCount(1);
      const other = page.locator(`[data-group="${second}"]`);
      const also = shared.filter((q) => bank.themes[q.themeIndices[1]!]!.id === second).length;
      await expect(other).toContainText(also === 1 ? 'Cette question compte aussi dans ce sujet' : 'Ces questions comptent aussi dans ce sujet');
      await other.locator(`[data-go-question="${question.id}"]`).click();
      await expect(row).toBeFocused();
      await expect(row).toBeInViewport();
      expect(page.url()).toBe(url);
    });
  }

  test('320 px : autres sujets fermés puis ouverts, encore ouverts au retour avec le focus sur le sujet', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const state = stateFor('full', FOUR, cycle);
    await openResults(page, state);
    const score = expectedBoard(state).ranked[2]!;
    const id = score.candidate.id;
    const subjectId = expectedSummary(state, score).least[0]!.themeId;
    await expect(subjectButton(page, id, FOUR[0]!)).toBeVisible();
    await expect(subjectButton(page, id, subjectId)).toBeHidden();
    await expandSummary(candidateItem(page, id));
    await expectNoHorizontalScroll(page);
    await subjectButton(page, id, subjectId).click();
    await expect(groupTitle(page, subjectId)).toBeFocused();
    await expectNoHorizontalScroll(page);
    await page.goBack();
    await expect(subjectButton(page, id, subjectId)).toBeFocused();
    await expect(subjectButton(page, id, subjectId)).toBeInViewport();
  });

  for (const scrolled of [false, true]) {
    test(`citations tardives : ${scrolled ? 'la fiche ne bouge pas si la personne a fait défiler' : 'la fiche revient au sujet'}`, async ({ page }) => {
      let release = () => {};
      const held = new Promise<void>((resolve) => {
        release = resolve;
      });
      const state = stateFor('full', FOUR, cycle);
      const score = expectedBoard(state).ranked[0]!;
      await page.route('**/data/versions/*/candidates/*.json', async (route) => {
        await held;
        await route.fulfill({ json: detail(1, score.candidate.id) });
      });
      await openResults(page, state);
      const subjectId = FOUR[3]!;
      await subjectButton(page, score.candidate.id, subjectId).click();
      await expect(groupTitle(page, subjectId)).toBeFocused();
      if (scrolled) await page.evaluate(() => window.scrollTo(0, 0));
      release();
      await expect(page.getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      if (scrolled) expect(await page.evaluate(() => window.scrollY)).toBe(0);
      else await expect.poll(async () => Math.round((await groupTitle(page, subjectId).boundingBox())!.y)).toBeLessThan(40);
    });
  }
});

test.describe('017 — candidats non classés', { tag: '@parcours' }, () => {
  for (const mode of ['short', 'full'] as Mode[]) {
    test(`${mode} : après le classement, raison du cœur, ni rang ni score global, ouverture d’un sujet`, async ({ page }) => {
      await page.unrouteAll();
      await servePublished(page, { current: 2 });
      const state = stateFor(mode, FOUR, cycle, 2);
      await openResults(page, state);
      const board = await expectBoard(page, state);
      const titles = (await main(page).getByRole('heading', { level: 2 }).allTextContents()).map((h) => h.replace(/\s/g, ' '));
      expect(titles.indexOf(msg('results.insufficient.title'))).toBe(titles.indexOf(msg('results.ranking.title')) + 1);

      const score = board.insufficient.find((s) => s.candidate.id === ADDED_IN_V2)!;
      const reason = unrankedReason(score)!;
      if (reason.kind !== 'too-few-positions') throw new Error('c22 a trop peu de positions connues');
      const text = `Nous connaissons ${reason.known} de ses positions sur vos ${reason.answered} réponses. Il en faudrait ${reason.required}.`;
      const item = candidateItem(page, ADDED_IN_V2);
      await expect(item).toContainText(text);
      await expect(item).not.toContainText('Rang');
      await expect(item.getByRole('meter')).toHaveCount(0);

      const summary = expectedSummary(state, score);
      await expandSummary(item);
      const listed = [...summary.priorities, ...summary.most, ...summary.least].map((s) => s.themeId);
      expect((await displayedSummary(item)).map((s) => s.id)).toEqual(listed);
      const subjectId = listed.at(-1)!;
      await subjectButton(page, ADDED_IN_V2, subjectId).click();
      await expect(groupTitle(page, subjectId)).toBeFocused();
      await expect(main(page)).toContainText(text);
      await expect(main(page)).not.toContainText('Rang ');
      await page.goBack();
      await expect(subjectButton(page, ADDED_IN_V2, subjectId)).toBeFocused();
    });

    test(`${mode} : au-dessus du seuil sans données sur les sujets clés, le texte parle des sujets clés`, async ({ page }) => {
      // Toutes les questions liées à un sujet clé sont passées : aucun sujet clé n'a de score.
      const bank = bankOf(1);
      const keys = new Set(FOUR.map((id) => bank.themeIndexById.get(id)!));
      const items = expectedSelection(mode, FOUR).items;
      const state = stateFor(mode, FOUR, (i) => (items[i]!.question.themeIndices.some((t) => keys.has(t)) ? 'skipped' : cycle(i)));
      const score = expectedBoard(state).insufficient.find((s) => unrankedReason(s)?.kind === 'too-few-on-priorities');
      expect(score, 'un candidat atteint le seuil sans sujet clé').toBeTruthy();
      const { known, answered } = score!.coverage!;
      await page.goto(linkFor(state));
      const item = candidateItem(page, score!.candidate.id);
      await expect(item).toContainText(`Nous connaissons ${known} de ses positions sur vos ${answered} réponses, mais pas assez sur vos sujets clés pour le classer.`);
      await expect(item).not.toContainText('Il en faudrait');
      // La personne a passé toutes les questions de ses sujets clés : rien à ouvrir, un simple texte.
      await expect(item.locator('[data-subjects="priorities"] li')).toHaveCount(FOUR.length);
      await expect(item.locator('[data-subjects="priorities"] button')).toHaveCount(0);
    });
  }
});

test.describe('017 — ce qui sépare deux candidats', { tag: '@parcours' }, () => {
  const POSITION = { [-2]: 'minus2', [-1]: 'minus1', 0: 'zero', 1: 'plus1', 2: 'plus2' } as const;

  /** Titre, questions, réponse et positions affichés, comparés au cœur. */
  async function expectDifferences(page: Page, state: ResultState, a: CandidateScore, b: CandidateScore) {
    const { gaps } = expectedGaps(state, a, b);
    const section = differences(page);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(msg('results.differences.title', { a: a.candidate.name, b: b.candidate.name }));
    await expect(firstChoice(page)).toHaveValue(a.candidate.id);
    await expect(secondChoice(page)).toHaveValue(b.candidate.id);
    const rows = section.locator('li[data-question]');
    await expect(rows).toHaveCount(gaps.length);
    expect(await rows.evaluateAll((lis) => lis.map((li) => li.getAttribute('data-question')))).toEqual(gaps.map((g) => g.questionId));
    for (const [i, gap] of gaps.entries()) {
      const row = rows.nth(i);
      await expect(row.getByRole('heading', { level: 3 })).toHaveText(bankOf(state.bankVersion).questionById.get(gap.questionId)!.text);
      await expect(row).toContainText(`${msg('ui.questionDetail.yourAnswer')} : ${LIKERT[gap.answer]}`);
      for (const [j, score] of [a, b].entries()) await expect(row.locator(`[data-candidate="${score.candidate.id}"]`)).toContainText(msg(`ui.positionCard.value.${POSITION[gap.positions[j]!]}`));
    }
  }

  /** Classé le mieux placé dont une position diffère de celles du premier : la banque fictive a des profils répétés. */
  function apartFrom(state: ResultState, a: CandidateScore) {
    const other = expectedBoard(state).ranked.find((s) => expectedGaps(state, a, s).gaps.length > 0);
    expect(other, 'un classé a une position différente du premier').toBeTruthy();
    return other!;
  }

  for (const mode of ['short', 'full'] as Mode[]) {
    test(`${mode} : les deux premiers, puis une autre paire et un échange ; questions du cœur, positions et sources`, async ({ page }) => {
      const state = stateFor(mode, FOUR, withSkips);
      const { ranked } = expectedBoard(state);
      const a = ranked[0]!;
      const b = apartFrom(state, a);
      const c = ranked.at(-1)!;
      await openResults(page, state);
      const url = page.url();
      await expectDifferences(page, state, a, ranked[1]!);
      await secondChoice(page).selectOption(b.candidate.id);
      await expectDifferences(page, state, a, b);
      await expect(firstChoice(page).getByRole('option')).toHaveText(ranked.map((s) => s.candidate.name));
      await differences(page).scrollIntoViewIfNeeded();
      await expect(differences(page).locator(`[data-candidate="${a.candidate.id}"] a[href^="https://exemple.invalid/"]`).first()).toHaveAttribute('href', new RegExp(`^https://exemple\\.invalid/${a.candidate.id}/`));
      await expect(differences(page)).toContainText(`Citation de ${b.candidate.name}`);
      await expect(differences(page).getByRole('link', { name: new RegExp(`${msg('ui.questionDetail.report')} · ${b.candidate.name}`) }).first()).toBeVisible();

      await secondChoice(page).selectOption(c.candidate.id);
      await expectDifferences(page, state, a, c);
      // Le candidat déjà présent dans l'autre liste : les deux s'échangent.
      await firstChoice(page).selectOption(c.candidate.id);
      await expectDifferences(page, state, c, a);
      expect(page.url()).toBe(url);
      // Le choix est conservé après la lecture d'une fiche.
      await rankingItems(page).first().locator('[data-open-candidate]').click();
      await page.goBack();
      await expect(firstChoice(page)).toHaveValue(c.candidate.id);
      await expectNoHorizontalScroll(page);
    });
  }

  test('mêmes positions : une phrase, aucune liste ; aucun classé : section absente', async ({ page }) => {
    const state = stateFor('full', FIVE, withSkips);
    const [a, b] = expectedBoard(state).ranked as [CandidateScore, CandidateScore];
    expect(expectedGaps(state, a, b), 'les deux premiers ont les mêmes positions').toMatchObject({ gaps: [], shared: expect.any(Number) });
    await openResults(page, state);
    await expect(differences(page)).toContainText(msg('results.differences.same', { a: a.candidate.name, b: b.candidate.name }));
    await expect(differences(page).locator('li[data-question]')).toHaveCount(0);

    const none = stateFor('short', FOUR, (i) => (i < 3 ? 1 : 'unanswered'));
    expect(expectedBoard(none).ranked).toHaveLength(0);
    await page.goto(linkFor(none));
    await expect(main(page).getByText(msg('results.ranking.noneTitle'))).toBeVisible();
    await expect(differences(page)).toHaveCount(0);
  });

  test('échec des sources : positions affichées, message même hors de la paire, rechargement des seuls fichiers en échec', async ({ page }) => {
    const state = stateFor('short', FOUR, cycle);
    const { ranked } = expectedBoard(state);
    const failing = [ranked[0]!.candidate.id, ranked.at(-1)!.candidate.id];
    let broken = true;
    await page.route('**/data/versions/*/candidates/*.json', (route) => (broken && failing.some((id) => route.request().url().endsWith(`/${id}.json`)) ? route.abort() : route.fallback()));
    const requests = watchDetails(page);
    await openResults(page, state);
    await differences(page).scrollIntoViewIfNeeded();
    const section = differences(page);
    await expect(section).toContainText(msg('results.differences.error'));
    await expectDifferences(page, state, ranked[0]!, ranked[1]!);
    await expect(section).toContainText(msg('ui.questionDetail.error'));
    // Aucun des deux n'est en échec : le message reste, sinon le rechargement désignerait la paire.
    await firstChoice(page).selectOption(ranked[2]!.candidate.id);
    await expect(section).toContainText(msg('results.differences.error'));
    await firstChoice(page).selectOption(ranked[0]!.candidate.id);
    requests.length = 0;
    broken = false;
    await section.getByRole('button', { name: msg('results.candidate.detailRetry') }).click();
    await expect(section).not.toContainText(msg('results.differences.error'));
    await expect(section).toContainText(`Citation de ${ranked[0]!.candidate.name}`);
    expect(requests).toEqual(allDetailPaths().filter((p) => failing.some((id) => p === detailPath(id))));
  });

  test('320 px : listes et questions sans défilement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const state = stateFor('full', FIVE, withSkips);
    await openResults(page, state);
    await secondChoice(page).selectOption(apartFrom(state, expectedBoard(state).ranked[0]!).candidate.id);
    await differences(page).scrollIntoViewIfNeeded();
    await expect(differences(page)).toContainText('Citation de');
    await expect(firstChoice(page)).toBeVisible();
    await expectNoHorizontalScroll(page);
  });

  test('requêtes : aucune en haut de page ; à l’approche, tous les candidats, dans le même ordre pour deux résultats', async ({ page }) => {
    const states = [stateFor('short', FOUR, cycle), stateFor('short', THREE, (i) => cycle(i + 2))];
    const tops = states.map((s) => expectedBoard(s).ranked.slice(0, 2).map((r) => r.candidate.id));
    expect(tops[0], 'deux liens aux premiers candidats différents').not.toEqual(tops[1]);
    const requests = watchDetails(page);
    for (const state of states) {
      requests.length = 0;
      await page.goto('/');
      await openResults(page, state);
      await expect(differences(page)).toHaveCount(1);
      await page.waitForLoadState('networkidle');
      expect(requests).toEqual([]);
      await differences(page).scrollIntoViewIfNeeded();
      await expect.poll(() => requests.length).toBe(allDetailPaths().length);
      await secondChoice(page).selectOption(apartFrom(state, expectedBoard(state).ranked[0]!).candidate.id);
      await expect(differences(page)).toContainText('Citation de');
      await expect(differences(page).getByText(msg('results.candidate.detailLoading'))).toHaveCount(0);
      expect(requests).toEqual(allDetailPaths());
    }
  });
});

test.describe('017 — classement serré', { tag: '@parcours' }, () => {
  const notice = (page: Page) => page.locator('[data-ranking-notice]');
  const tightnessOf = (state: ResultState) => rankingTightness(expectedBoard(state).ranked);

  /** Premier résultat qui remplit la condition : sujets et réponses varient, le cœur décide. */
  function findState(mode: Mode, accept: (t: ReturnType<typeof tightnessOf>) => boolean): ResultState {
    const answers: ((i: number) => Exclude<Answer, 'unanswered'>)[] = [cycle, withSkips, () => 0, () => 1, () => 2, () => -2, (i) => (i % 2 ? 2 : -2), ...[1, 2, 3, 4].map((k) => (i: number) => cycle(i + k)), ...[2, 3, 4].map((k) => (i: number) => cycle(i * k))];
    for (const priorities of [FOUR, THREE, FIVE]) {
      for (const answerAt of answers) {
        const state = stateFor(mode, priorities, answerAt);
        if (accept(tightnessOf(state))) return state;
      }
    }
    throw new Error(`aucun résultat ne remplit la condition en mode ${mode}`);
  }

  /**
   * Résultat où le premier est détaché. Les profils de la banque fictive se répètent : les réponses
   * suivent un candidat, et contredisent son semblable là où sa propre position est inconnue.
   */
  function detachedState(mode: Mode): ResultState {
    const board = expectedBoard(stateFor(mode, FOUR, () => 0));
    const scores = [...board.ranked, ...board.insufficient];
    for (const leader of scores) {
      for (const twin of scores) {
        const state = stateFor(mode, FOUR, (i) => leader.questions[i]!.candidatePosition?.[0] ?? ((twin.questions[i]!.candidatePosition?.[0] ?? 0) > 0 ? -2 : 2));
        const t = tightnessOf(state);
        if (t.closeCount === 1 && !t.allMixed) return state;
      }
    }
    throw new Error(`aucun premier détaché en mode ${mode}`);
  }

  for (const mode of ['short', 'full'] as Mode[]) {
    test(`${mode} : encart au-dessus du classement, nombre du cœur, premier compris`, async ({ page }) => {
      const state = findState(mode, (t) => t.closeCount >= 2 && !t.allMixed);
      const { ranked } = expectedBoard(state);
      const first = ranked[0]!.global!.percent;
      const close = ranked.filter((s) => first - s.global!.percent <= TIGHT_RANKING_POINTS).length;
      await openResults(page, state);
      await expect(notice(page)).toHaveCount(1);
      await expect(notice(page)).toContainText(msg('results.tight.title'));
      await expect(notice(page)).toContainText(msg('results.tight.body', { count: close, points: TIGHT_RANKING_POINTS }));
      await expect(notice(page)).not.toContainText('Vos réponses ne vous rapprochent');
      const [box, list] = [await notice(page).boundingBox(), await rankingList(page).boundingBox()];
      expect(box!.y + box!.height).toBeLessThanOrEqual(list!.y);
    });

    test(`${mode} : premier détaché, aucun encart`, async ({ page }) => {
      const state = detachedState(mode);
      await openResults(page, state);
      await expectBoard(page, state);
      await expect(notice(page)).toHaveCount(0);
    });
  }

  test('320 px : serré et tous mitigés, un seul encart avec les deux textes', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const state = findState('short', (t) => t.closeCount >= 2 && t.allMixed);
    await openResults(page, state);
    await expect(notice(page)).toHaveCount(1);
    await expect(notice(page)).toContainText(msg('results.tight.title'));
    await expect(notice(page)).toContainText(msg('results.tight.body', { count: tightnessOf(state).closeCount, points: TIGHT_RANKING_POINTS }));
    await expect(notice(page)).toContainText('Tous les scores sont entre 40 et 59 %.');
    await expect(notice(page)).not.toContainText(msg('results.mixed.title'));
    await expectNoHorizontalScroll(page);
  });
});

test.describe('012 US3 — signaler une erreur', { tag: '@parcours' }, () => {
  test('depuis la fiche : formulaire prérempli en 2 clics, sans donnée du parcours (SC-004)', async ({ page }) => {
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    const fragment = new URL(page.url()).hash.slice(1);
    const first = expectedBoard(state).ranked[0]!.candidate.id;
    // Clic 1 : la fiche ; clic 2 : le lien.
    await rankingItems(page).first().locator('[data-open-candidate]').click();
    const row = page.locator('li[data-question]').filter({ has: page.getByRole('link', { name: msg('ui.questionDetail.reportEmailLabel') }) }).first();
    const questionId = (await row.getAttribute('data-question'))!;
    const link = row.getByRole('link', { name: `${msg('ui.questionDetail.report')} ${msg('ui.questionDetail.newTab')}` });
    await expect(link).toHaveAttribute('target', '_blank');
    const href = (await link.getAttribute('href'))!;
    const url = new URL(href);
    expect(url.pathname).toMatch(/\/issues\/new$/);
    expect(url.searchParams.get('template')).toBe('signalement-position.yml');
    expect([...url.searchParams.keys()].sort()).toEqual(['candidat', 'enonce', 'question', 'source', 'template', 'title', 'valeur', 'version']);
    expect(url.searchParams.get('question')).toBe(questionId);
    expect(url.searchParams.get('candidat')).toContain(`(${first})`);
    expect(url.searchParams.get('source')).toContain(`https://exemple.invalid/${first}/`);
    expect(url.searchParams.get('version')).toBe('1');
    expect(href).not.toContain('#');
    expect(href).not.toContain(fragment);
    const email = decodeURIComponent((await row.getByRole('link', { name: msg('ui.questionDetail.reportEmailLabel') }).getAttribute('href'))!);
    expect(email).not.toContain(fragment);
    expect(email).not.toContain(msg('ui.questionDetail.yourAnswer'));
    await expectNoHorizontalScroll(page);
  });
});

test.describe('012 US3 — signaler depuis la comparaison', { tag: '@parcours' }, () => {
  test('thème déplié : positions côte à côte, formulaire prérempli en 2 clics, sources des comparés ou de tous (SC-004)', async ({ page }) => {
    const detailRequests = watchDetails(page);
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    const fragment = new URL(page.url()).hash.slice(1);
    const ids = expectedBoard(state).ranked.map((s) => s.candidate.id).slice(0, 2);
    for (const id of ids) await main(page).locator(`[data-compare-candidate="${id}"]`).click();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }).click();
    await expect(page.getByRole('heading', { level: 2, name: msg('results.compare.detailTitle') })).toBeVisible();
    // Atteindre « Comparer » peut faire passer près de « Ce qui sépare » : aucun candidat ou tous,
    // jamais une partie, qui désignerait les premiers (017, R9).
    await page.waitForLoadState('networkidle');
    const before = [...detailRequests];
    if (before.length > 0) expect(before).toEqual(allDetailPaths());
    // Clic 1 : le thème ; clic 2 : le lien.
    await main(page).locator('details[data-group] > summary').first().click();
    const row = main(page).locator('details[open] li[data-question]').filter({ has: page.getByRole('link', { name: new RegExp(msg('ui.questionDetail.report')) }) }).first();
    const link = row.getByRole('link', { name: new RegExp(`${msg('ui.questionDetail.report')} · `) }).first();
    const url = new URL((await link.getAttribute('href'))!);
    expect(url.searchParams.get('template')).toBe('signalement-position.yml');
    expect(url.searchParams.get('question')).toBe(await row.getAttribute('data-question'));
    expect(url.searchParams.get('source')).toContain('https://exemple.invalid/');
    expect(url.href).not.toContain(fragment);
    // Les fichiers déjà lus ne repartent pas ; sinon, ceux des deux candidats comparés.
    expect(detailRequests.slice(before.length)).toEqual(before.length > 0 ? [] : ids.map((id) => detailPath(id)));
    await page.setViewportSize({ width: 320, height: 720 });
    await expectNoHorizontalScroll(page);
  });
});

test.describe('012 US3 — micro-feedback', { tag: '@parcours' }, () => {
  test('après « Données insuffisantes », avant le partage, sans défilement horizontal', async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    await openResults(page, stateFor('short', FOUR, cycle, 2));
    // `msg` rend des espaces ordinaires ; le texte brut garde les insécables.
    const headings = (await main(page).getByRole('heading', { level: 2 }).allTextContents()).map((h) => h.replace(/\s/g, ' '));
    const at = (title: string) => headings.indexOf(title);
    expect(at(msg('ui.fairnessPrompt.question'))).toBeGreaterThan(at(msg('results.insufficient.title')));
    expect(at(msg('ui.fairnessPrompt.question'))).toBeLessThan(at(msg('results.share.title')));
    await main(page).getByRole('button', { name: msg('ui.fairnessPrompt.no') }).click();
    await expect(main(page).getByRole('link', { name: msg('ui.fairnessPrompt.comment') })).toBeFocused();
    await expectNoHorizontalScroll(page);
  });
});

test.describe('US5 — comparer de deux à quatre candidats', () => {
  async function toggle(page: Page, id: string) {
    await main(page).locator(`[data-compare-candidate="${id}"]`).click();
  }

  test('2 (dont un insuffisant) puis 4, 5e refusé et annoncé, retrait, retour arrière, lien inchangé', async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    const state = stateFor('short', FOUR, cycle, 2);
    await openResults(page, state);
    const url = page.url();
    const ranked = expectedBoard(state).ranked.map((s) => s.candidate.id);
    await toggle(page, ranked[0]!);
    await toggle(page, ADDED_IN_V2);
    await expect(main(page)).toContainText(msg('results.compare.added', { name: ADDED_IN_V2 }));
    await page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }).click();
    await expect(page.getByRole('heading', { level: 1, name: msg('results.compare.title') })).toBeFocused();
    const table = page.getByRole('table');
    await expect(table.getByRole('columnheader')).toHaveText([msg('ui.comparisonTable.theme'), ranked[0]!, ADDED_IN_V2]);
    const globalRow = table.getByRole('row').filter({ has: page.getByRole('rowheader', { name: msg('ui.comparisonTable.global') }) });
    await expect(globalRow).toContainText(msg('ui.comparisonTable.insufficient'));
    await expect(table.getByRole('rowheader').nth(1)).toContainText(`Sujet clé : ${FOUR[0]}`);
    expect(page.url()).toBe(url);
    // Retour, 3e et 4e ajoutés, 5e refusé (011, FR-018).
    await page.goBack();
    await expect(resultsHeading(page)).toBeVisible();
    await toggle(page, ranked[1]!);
    await toggle(page, ranked[2]!);
    const fifth = main(page).locator(`[data-compare-candidate="${ranked[3]}"]`);
    await expect(fifth).toHaveAttribute('aria-disabled', 'true');
    // aria-disabled : focalisable mais inactif ; le clic forcé ne change rien et la limite est écrite.
    await fifth.click({ force: true });
    await expect(fifth).toHaveAttribute('aria-pressed', 'false');
    await expect(main(page).getByText(msg('results.compare.limit')).first()).toBeVisible();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 4 }) }).click();
    await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(5);
    // Retrait : reste ouverte à 2, retour au classement à 1.
    await page.getByRole('button', { name: msg('ui.comparisonTable.remove', { name: ranked[2]! }) }).click();
    await page.getByRole('button', { name: msg('ui.comparisonTable.remove', { name: ADDED_IN_V2 }) }).click();
    await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(3);
    await page.getByRole('button', { name: msg('ui.comparisonTable.remove', { name: ranked[1]! }) }).click();
    await expect(resultsHeading(page)).toBeVisible();
    await expect(main(page).locator(`[data-compare-candidate="${ranked[0]}"]`)).toHaveAttribute('aria-pressed', 'true');
    expect(page.url()).toBe(url);
  });

  test('« Comparer » depuis la fiche', async ({ page }) => {
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    const ranked = expectedBoard(state).ranked.map((s) => s.candidate.id);
    await toggle(page, ranked[1]!);
    await rankingItems(page).first().locator('[data-open-candidate]').click();
    await page.getByRole('button', { name: msg('results.candidate.compare') }).click();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }).click();
    await expect(page.getByRole('heading', { level: 1, name: msg('results.compare.title') })).toBeVisible();
  });

  test('320 px : comparaison en blocs, aucun défilement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    const state = stateFor('short', FIVE, cycle);
    await openResults(page, state);
    const ranked = expectedBoard(state).ranked.map((s) => s.candidate.id);
    for (const id of ranked.slice(0, 3)) await toggle(page, id);
    await page.getByRole('button', { name: msg('results.compare.action', { count: 3 }) }).click();
    await expect(page.locator('[data-layout="blocks"]')).toBeVisible();
    await expect(page.getByRole('table')).toBeHidden();
    await expectNoHorizontalScroll(page);
  });
});

test.describe('Transversal', () => {
  test('trafic : liste blanche d’URL, aucune ne porte la charge du fragment (SC-003)', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const urls: string[] = [];
    const measures: string[] = [];
    page.on('request', (r) => {
      if (isCleanMeasureRequest(r)) {
        measures.push(r.postData()!);
        return;
      }
      urls.push(r.url());
      expect(['GET', 'HEAD'], r.url()).toContain(r.method());
      expect(r.postData(), r.url()).toBeNull();
    });
    const state = stateFor('full', FIVE, withSkips);
    const href = linkFor(state);
    const payload = href.split('#1.')[1]!;
    await openResults(page, state);
    await page.getByRole('button', { name: msg('ui.sharePanel.copy') }).click();
    await rankingItems(page).first().locator('[data-open-candidate]').click();
    await expect(page.getByRole('list', { name: msg('results.candidate.themes') })).toBeVisible();
    await page.goBack();
    const ids = expectedBoard(state).ranked.map((s) => s.candidate.id);
    await main(page).locator(`[data-compare-candidate="${ids[0]}"]`).click();
    await main(page).locator(`[data-compare-candidate="${ids[1]}"]`).click();
    await page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }).click();
    await expect(page.getByRole('heading', { level: 1, name: msg('results.compare.title') })).toBeVisible();
    expect(urls.length).toBeGreaterThan(0);
    for (const body of measures) expect(body.includes(payload.slice(0, 12)), body).toBe(false);
    for (const raw of urls) {
      const url = new URL(raw);
      expect(url.origin, raw).toBe(new URL(page.url()).origin);
      // Seul paramètre admis : l'identifiant de cache des navigations du routeur Next ; aucun sur les données.
      expect([...url.searchParams.keys()].filter((k) => k !== '_rsc'), raw).toEqual([]);
      if (url.pathname.startsWith('/data/')) expect(url.search, raw).toBe('');
      expect(raw.includes(payload.slice(0, 12)), raw).toBe(false);
      expect(/^\/(_next\/|__next\.|data\/versions\.json$|data\/glossary\.json$|data\/versions\/\d+\/main\.json$|data\/versions\/\d+\/candidates\/[a-z0-9-]+\.json$|resultats(\/|\.|$)|methodologie|questionnaire|journal|mentions-legales|confidentialite|favicon|$)/.test(url.pathname), url.pathname).toBe(true);
    }
  });

  test('clavier seul : classement → fiche → retour → comparaison → partage, focus visible (SC-008)', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const state = stateFor('short', FOUR, cycle);
    await openResults(page, state);
    const ids = expectedBoard(state).ranked.map((s) => s.candidate.id);
    const focusOn = async (locator: Locator) => {
      // Chaque sujet d'un résumé est un bouton (017) : tout le classement compte plus de 200 arrêts.
      for (let i = 0; i < 500; i++) {
        if (await locator.evaluate((el) => el === document.activeElement)) return;
        await page.keyboard.press('Tab');
      }
      throw new Error('élément jamais atteint au clavier');
    };
    const expectFocusVisible = async () => {
      const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
      expect(outline).not.toBe('none');
    };
    await focusOn(page.locator(`[data-open-candidate="${ids[0]}"]`));
    await expectFocusVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: ids[0] })).toBeFocused();
    await focusOn(page.getByRole('button', { name: msg('results.candidate.back') }).first());
    await page.keyboard.press('Enter');
    await expect(page.locator(`[data-open-candidate="${ids[0]}"]`)).toBeFocused();
    for (const id of ids.slice(0, 2)) {
      await focusOn(page.locator(`[data-compare-candidate="${id}"]`));
      await expectFocusVisible();
      await page.keyboard.press('Space');
    }
    await focusOn(page.getByRole('button', { name: msg('results.compare.action', { count: 2 }) }));
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: msg('results.compare.title') })).toBeFocused();
    await focusOn(page.getByRole('button', { name: msg('ui.sharePanel.copy') }));
    await expectFocusVisible();
    await page.keyboard.press('Enter');
    await expect(main(page).getByText(msg('ui.sharePanel.copied'))).toBeVisible();
  });

  test('contraste élevé (forced-colors) : ex æquo, sujets clés et données insuffisantes restent écrits', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.unrouteAll();
    await servePublished(page, { current: 2 });
    const state = stateFor('short', THREE, () => 0, 2);
    await openResults(page, state);
    await expect(rankingList(page).getByText(msg('ui.rankingList.tied')).first()).toBeVisible();
    await expect(insufficientSection(page).getByText(msg('ui.insufficientList.status')).first()).toBeVisible();
    await rankingItems(page).first().locator('[data-open-candidate]').click();
    await expect(page.getByRole('list', { name: msg('results.candidate.themes') }).getByText(/sujet clé/).first()).toBeVisible();
  });
});

test.describe('009 — banque en règles de sélection 3', () => {
  test('lien v3 : classement identique à celui du cœur ; lien v2 rejoué inchangé', async ({ page }) => {
    await page.unrouteAll();
    await servePublished(page, { current: 3 });
    const state = stateFor('short', FOUR, cycle, 3);
    await openResults(page, state);
    await expectBoard(page, state);
    const older = stateFor('short', FOUR, cycle, 2);
    await openResults(page, older);
    await expectBoard(page, older, 3);
  });
});
