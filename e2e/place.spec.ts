// Votre place parmi les candidats (015) : colonne, vue du dessus, candidats affichés, sélection gardée (US1),
// sujets croisés (US2), fiche (US3), clavier, animations réduites, petits écrans (US4). Sans WebGL : place-sans-3d.spec.ts.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll } from './fixtures/layout';
import type { Answer, Mode, ResultState } from '../src/core/types';
import { ADDED_IN_V2, expectedBoard, expectedSelection, linkFor, msg, servePublished, stateFor } from './fixtures/published';
import { closestIds, expectedAt, expectedRows, expectedSheet, positionRows, respondentAt, sheetOf } from './fixtures/place';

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

async function open(page: Page, mode: Mode = 'full', state: ResultState = stateFor(mode, FOUR, cycle)) {
  await servePublished(page, { current: state.bankVersion });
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

// ── US2 : sujets croisés.

const subject = (page: Page, key: string) => section(page).locator(`[data-place-subject="${key}"]`);
const scene = (page: Page) => section(page).locator('[data-place-scene]');
const kind = (page: Page) => scene(page).getAttribute('data-place-scene');
const shownIds = (page: Page) => section(page).locator('[data-place-candidate][aria-pressed="true"]').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-place-candidate')).sort());

/** Coordonnées tracées : lignes à un sujet, noms à deux et trois. */
async function tracedAt(page: Page) {
  const nodes = await section(page).locator('[data-scene-at]').evaluateAll((ns) => ns.map((n) => [n.getAttribute('data-scene-row') ?? n.getAttribute('data-scene-name'), n.getAttribute('data-scene-at')!.split(' ').map(Number)] as const));
  return Object.fromEntries(nodes);
}

/** Tableau et tracé égaux au cœur, pour les sujets donnés (US4, f). */
async function expectCross(page: Page, state: ResultState, keys: string[]) {
  expect(await positionRows(section(page))).toEqual(expectedRows(state, keys));
  expect(await tracedAt(page)).toEqual(expectedAt(state, keys));
  const you = await section(page).locator('[data-scene-you]').getAttribute('data-scene-you');
  expect(you!.split(' ').map(Number)).toEqual(respondentAt(state, keys));
  const board = expectedBoard(state);
  const names = closestIds(state, keys).map((id) => [...board.ranked, ...board.insufficient].find((s) => s.candidate.id === id)!.candidate.name);
  for (const name of names) await expect(section(page).locator('[data-place-closest]')).toContainText(name);
}

test('un, deux, trois sujets : positions du cœur, quatrième refusé, retrait complet', { tag: '@parcours' }, async ({ page }) => {
  // Rendu logiciel de la scène en CI : plusieurs vues à la suite.
  test.slow();
  const state = stateFor('full', FOUR, cycle);
  const board = await open(page);
  await showColumn(page);
  await candidate(page, board.ranked[0]!.candidate.id).click();
  const before = await shownIds(page);
  const keys: string[] = [];
  for (const [key, expected] of [['t04', 'line'], ['t02', 'plane'], ['t10', 'space']] as const) {
    await subject(page, key).click();
    keys.push(key);
    await expect(scene(page)).toHaveAttribute('data-place-scene', expected);
    await expectCross(page, state, keys);
    await expectNoHorizontalScroll(page);
  }
  await expect(section(page).locator('[data-place-rotate]')).toHaveCount(4);

  const fourth = subject(page, 't01');
  await expect(fourth).toHaveAttribute('aria-disabled', 'true');
  await expect(fourth).toHaveAccessibleDescription(msg('ui.place.subjects.full'));
  await fourth.click({ force: true });
  await expect(fourth).toHaveAttribute('aria-pressed', 'false');

  // Sujets retrouvés après une fiche.
  await main(page).locator('[data-open-candidate]').first().click();
  await expect(section(page)).toHaveCount(0);
  await page.goBack();
  // Le tableau, déplié, précède la scène : elle se charge quand on y arrive.
  await section(page).locator('[data-place-counts]').scrollIntoViewIfNeeded();
  await expect(canvas(page)).toBeVisible();
  expect(await kind(page)).toBe('space');
  await expectCross(page, state, keys);

  for (const key of keys) await subject(page, key).click();
  await expect(viewButton(page, 'column')).toHaveAttribute('aria-pressed', 'true');
  expect(await kind(page)).toBe('column');
  expect(await shownIds(page)).toEqual(before);
});

test('sujet sans réponse bloqué ; candidat à position inconnue décoché depuis sa ligne', { tag: '@parcours' }, async ({ page }) => {
  const items = expectedSelection('full', FOUR).items;
  const inTheme = (index: number) => items.flatMap((item, i) => (item.question.themeIndices[0] === index ? [i] : []));
  // t02 entièrement passé ; sur t05, deux réponses choisies pour qu'un des trois premiers y soit inconnu.
  const own = inTheme(5);
  const pairs = own.flatMap((a, i) => own.slice(i + 1).map((b) => [a, b]));
  const base = stateFor('full', FOUR, cycle);
  const found = pairs
    .map((kept) => ({ ...base, answers: base.answers.map((a, i) => (inTheme(2).includes(i) || (own.includes(i) && !kept.includes(i)) ? ('skipped' as const) : a)) }))
    .map((state) => ({ state, id: expectedBoard(state).ranked.slice(0, 3).find((s) => !(s.candidate.id in expectedAt(state, ['t05'])))?.candidate.id }))
    .find((x) => x.id !== undefined);
  const { state, id } = found!;
  await open(page, 'full', state);
  await showColumn(page);

  await expect(subject(page, 't02')).toHaveAttribute('aria-disabled', 'true');
  await expect(subject(page, 't02')).toHaveAccessibleDescription(msg('ui.place.subjects.blocked', { subjects: 't02' }));
  await subject(page, 't02').click({ force: true });
  expect(await kind(page)).toBe('column');

  await subject(page, 't05').click();
  const row = section(page).locator(`[data-scene-row="${id}"]`);
  await expect(row).toContainText(msg('ui.place.cross.unknownRow'));
  await expect(section(page).locator('[data-place-counts]')).toContainText(id!);
  await expectCross(page, state, ['t05']);
  await expect(section(page).locator('[data-place-candidate]')).toHaveCount(expectedBoard(state).ranked.length);
  await row.getByRole('button').click();
  await expect(row.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  await subject(page, 't05').click();
  await expect(candidate(page, id!)).toHaveAttribute('aria-pressed', 'false');
});

test('candidat non classé : à deux sujets, pas à un', async ({ page }) => {
  const state = stateFor('full', FOUR, cycle, 2);
  expect(expectedBoard(state).insufficient.map((s) => s.candidate.id)).toContain(ADDED_IN_V2);
  const pairs = FOUR.flatMap((a, i) => FOUR.slice(i + 1).map((b) => [a, b]));
  const keys = pairs.find((pair) => ADDED_IN_V2 in expectedAt(state, pair))!;
  await open(page, 'full', state);
  await showColumn(page);
  await subject(page, keys[0]!).click();
  await expect(section(page).locator(`[data-scene-row="${ADDED_IN_V2}"]`)).toHaveCount(0);
  await expect(section(page).getByText(msg('ui.place.legend.unranked'))).toHaveCount(0);
  await subject(page, keys[1]!).click();
  await expect(section(page).locator(`[data-scene-name="${ADDED_IN_V2}"]`)).toHaveCount(1);
  await expect(section(page).getByText(msg('ui.place.legend.unranked'))).toBeVisible();
  await expectCross(page, state, keys);
});

// ── US3 : la fiche d'un candidat.

const sheet = (page: Page) => section(page).getByRole('dialog');
const point = (page: Page, ref: string) => section(page).locator(`[data-place-point="${ref}"]`);

/** Clic à l'endroit d'un point, là où son bouton invisible est posé. */
async function clickPoint(page: Page, ref: string) {
  await point(page, ref).evaluate((n) => n.scrollIntoView({ block: 'center' }));
  // La scène finit de s'installer : le bouton ne bouge plus.
  const at = () => point(page, ref).boundingBox();
  await expect.poll(async () => JSON.stringify(await at()) === (await page.waitForTimeout(150), JSON.stringify(await at()))).toBe(true);
  const box = (await at())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

test('fiche depuis la colonne, le radar et une vue croisée : valeurs du cœur', { tag: '@parcours' }, async ({ page }) => {
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = stateFor('full', FOUR, cycle);
  const board = await open(page);
  const ids = board.ranked.map((s) => s.candidate.id);
  await showColumn(page);
  await expect(sheet(page)).toHaveCount(0);

  await clickPoint(page, `${ids[0]}/t02`);
  await expect(sheet(page)).toBeVisible();
  expect(await sheetOf(section(page))).toEqual(expectedSheet(state, ids[0]!, ['t02', ...FOUR]));
  await expect(sheet(page).getByRole('heading')).toBeFocused();
  await expectNoHorizontalScroll(page);

  // Un clic ailleurs dans la scène la ferme ; le focus revient au point. Un nom coché ne l'ouvre pas.
  await canvas(page).click({ position: { x: 3, y: 3 } });
  await expect(sheet(page)).toHaveCount(0);
  await expect(point(page, `${ids[0]}/t02`)).toBeFocused();
  await candidate(page, ids[4]!).click();
  await expect(candidate(page, ids[4]!)).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet(page)).toHaveCount(0);
  await candidate(page, ids[4]!).click();

  // Fiche ouverte : un nom coché la remplace, un nom décoché ne la change pas.
  await point(page, `${ids[0]}/t02`).focus();
  await page.keyboard.press('Enter');
  await candidate(page, ids[4]!).click();
  expect(await sheetOf(section(page))).toEqual(expectedSheet(state, ids[4]!, ['t02', ...FOUR]));
  await candidate(page, ids[4]!).click();
  await expect(candidate(page, ids[4]!)).toHaveAttribute('aria-pressed', 'false');
  expect((await sheetOf(section(page))).name).toBe(board.ranked[4]!.candidate.name);
  await sheet(page).getByRole('button', { name: msg('ui.place.sheet.close') }).click();
  await expect(sheet(page)).toHaveCount(0);

  // Vue du dessus : le point le plus proche du clic.
  await viewButton(page, 'top').click();
  await expect(radar(page)).toBeVisible();
  const mark = radar(page).locator(`[data-point="3/t04"]`);
  await mark.scrollIntoViewIfNeeded();
  const at = (await mark.boundingBox())!;
  await page.mouse.click(at.x + at.width / 2 + 2, at.y + at.height / 2 + 2);
  await expect(sheet(page)).toBeVisible();
  const picked = await sheetOf(section(page));
  const pickedId = board.ranked.slice(0, 3).find((s) => s.candidate.name === picked.name)!.candidate.id;
  expect(picked).toEqual(expectedSheet(state, pickedId, [picked.rows[0]!.key, ...FOUR.filter((k) => k !== picked.rows[0]!.key)]));
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);

  // Vue croisée, puis changement de sujets : la fiche se ferme.
  await subject(page, 't04').click();
  await subject(page, 't02').click();
  await expect(scene(page)).toHaveAttribute('data-place-scene', 'plane');
  const [placed] = Object.keys(expectedAt(state, ['t04', 't02']));
  await clickPoint(page, `${placed}/t04`);
  await expect(sheet(page)).toBeVisible();
  const cross = await sheetOf(section(page));
  const crossId = [...board.ranked, ...board.insufficient].find((s) => s.candidate.name === cross.name)!.candidate.id;
  expect(cross).toEqual(expectedSheet(state, crossId, ['t04', 't02']));
  await subject(page, 't02').click();
  await expect(sheet(page)).toHaveCount(0);
});

test('un glissement tourne la colonne sans ouvrir ni fermer la fiche', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const board = await open(page);
  await showColumn(page);
  const ref = `${board.ranked[0]!.candidate.id}/t01`;
  await canvas(page).evaluate((n) => n.scrollIntoView({ block: 'center' }));
  const drag = async (dx: number) => {
    const box = (await point(page, ref).boundingBox())!;
    await page.mouse.move(box.x + 12, box.y + 12);
    await page.mouse.down();
    await page.mouse.move(box.x + 12 + dx, box.y + 12, { steps: 6 });
    await page.mouse.up();
  };
  const at = () => point(page, ref).evaluate((n) => n.style.transform);
  const before = await at();
  await drag(60);
  await expect.poll(at).not.toBe(before);
  await expect(sheet(page)).toHaveCount(0);
  await point(page, ref).focus();
  await page.keyboard.press('Enter');
  const moved = await at();
  await section(page).locator('[data-place-rotate="left"]').click();
  await expect.poll(at).not.toBe(moved);
  await expect(sheet(page)).toBeVisible();
});

test('fiche au clavier seul, retour du focus compris', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const state = stateFor('full', FOUR, cycle);
  const board = await open(page);
  const ids = board.ranked.map((s) => s.candidate.id);
  await showColumn(page);
  await candidate(page, ids[0]!).focus();
  const first = section(page).locator('[data-place-point][tabindex="0"]');
  await tabTo(page, first);
  await expect(section(page).locator('[data-place-point]')).toHaveCount(expectedBoard(state).ranked[0]!.themes.filter((t) => t.kind === 'theme' && t.score !== null).length);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  const ref = (await page.evaluate(() => document.activeElement!.getAttribute('data-place-point')))!;
  const [id, key] = ref.split('/') as [string, string];
  expect(id).toBe(ids[1]);
  await page.keyboard.press('Enter');
  expect(await sheetOf(section(page))).toEqual(expectedSheet(state, id, [key, ...FOUR.filter((k) => k !== key)]));
  await page.keyboard.press('Escape');
  await expect(sheet(page)).toHaveCount(0);
  await expect(point(page, ref)).toBeFocused();
  await page.keyboard.press('Enter');
  await tabTo(page, sheet(page).getByRole('button', { name: msg('ui.place.sheet.close') }));
  await page.keyboard.press('Enter');
  await expect(point(page, ref)).toBeFocused();

  // Depuis le tableau d'une vue croisée, y compris pour un candidat sans point.
  await subject(page, 't04').click();
  await section(page).locator('details[data-position-table] summary').focus();
  await page.keyboard.press('Enter');
  const line = section(page).locator(`[data-place-open="${ids[2]}"]:visible`);
  await tabTo(page, line);
  await page.keyboard.press('Enter');
  expect(await sheetOf(section(page))).toEqual(expectedSheet(state, ids[2]!, ['t04']));
  await page.keyboard.press('Escape');
  await expect(line).toBeFocused();
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [320, 1280]) {
    test(`fiche, ${width} px, ${colorScheme} : dans le cadre, ni défilement horizontal ni violation axe`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      await showColumn(page);
      for (const view of ['column', 'top'] as const) {
        await viewButton(page, view).click();
        await section(page).locator('[data-place-point][tabindex="0"]').focus();
        await page.keyboard.press('Enter');
        const frame = (await (view === 'column' ? canvas(page) : section(page).locator('[data-place-frame]')).boundingBox())!;
        await expect.poll(async () => {
          const box = (await sheet(page).boundingBox())!;
          return box.x >= frame.x && box.x + box.width <= frame.x + frame.width && box.y >= 0 && box.height <= 800;
        }).toBe(true);
        await expectNoHorizontalScroll(page);
        const { violations } = await new AxeBuilder({ page }).include('[data-place]').analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
      }
    });
  }
}

test('au doigt, un appui sur un point ouvre la fiche et la laisse ouverte', { tag: '@parcours' }, async ({ page, isMobile }) => {
  test.skip(!isMobile, 'geste tactile : projet mobile');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const board = await open(page);
  await showColumn(page);
  const ref = `${board.ranked[0]!.candidate.id}/t01`;
  await canvas(page).evaluate((n) => n.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  const box = (await point(page, ref).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect(sheet(page)).toBeVisible();
  await page.waitForTimeout(500);
  await expect(sheet(page).getByRole('heading')).toBeFocused();
});

// ── US4 : la même information, autrement.

/** Avance à la touche Tab jusqu'à l'élément voulu ; le focus reste visible à chaque arrêt. */
async function tabTo(page: Page, target: ReturnType<typeof section>) {
  for (let i = 0; i < 500; i++) {
    if (await target.evaluate((n) => n === document.activeElement)) {
      expect(await target.evaluate((n) => getComputedStyle(n).outlineStyle)).not.toBe('none');
      return;
    }
    await page.keyboard.press('Tab');
  }
  throw new Error('élément jamais atteint au clavier');
}

test('clavier seul : vue, candidats, sujets et rotation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const board = await open(page);
  await showColumn(page);
  await main(page).locator('[data-open-candidate]').first().focus();
  await tabTo(page, subject(page, 't01'));
  await tabTo(page, viewButton(page, 'top'));
  await page.keyboard.press('Enter');
  await expect(radar(page)).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(canvas(page)).toBeVisible();
  const first = board.ranked[0]!.candidate.id;
  await tabTo(page, candidate(page, first));
  await page.keyboard.press('Space');
  await expect(candidate(page, first)).toHaveAttribute('aria-pressed', 'false');
  await tabTo(page, section(page).locator('[data-place-rotate="left"]'));
  const label = section(page).locator('[data-scene-axis="t01"]');
  const before = await label.evaluate((n) => n.style.transform);
  await page.keyboard.press('Enter');
  await expect.poll(() => label.evaluate((n) => n.style.transform)).not.toBe(before);

  await subject(page, 't01').focus();
  await page.keyboard.press('Space');
  await expect(scene(page)).toHaveAttribute('data-place-scene', 'line');
  await expect(subject(page, 't01')).toBeFocused();
  // Les lignes de la scène sont atteintes au clavier, avec les mêmes règles.
  await tabTo(page, candidate(page, first));
  await page.keyboard.press('Space');
  await expect(candidate(page, first)).toHaveAttribute('aria-pressed', 'true');
  for (const key of ['t04', 't07']) {
    await subject(page, 't01').focus();
    await tabTo(page, subject(page, key));
    await page.keyboard.press('Space');
  }
  await expect(scene(page)).toHaveAttribute('data-place-scene', 'space');
  await tabTo(page, section(page).locator('[data-place-recenter]'));
  await tabTo(page, section(page).locator('details[data-position-table] summary'));
  await page.keyboard.press('Enter');
  await expect(section(page).getByRole('table')).toBeVisible();
});

test('animations réduites : aucune image rendue sans action', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const counter = { draws: 0 };
    Object.assign(window, { counter });
    const proto = WebGL2RenderingContext.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) {
      const original = proto[name]!;
      proto[name] = function (this: unknown, ...args: unknown[]) {
        counter.draws += 1;
        return original.apply(this, args);
      };
    }
  });
  await open(page);
  await showColumn(page);
  const draws = () => page.evaluate(() => (window as unknown as { counter: { draws: number } }).counter.draws);
  const still = async () => {
    await page.waitForTimeout(400);
    const before = await draws();
    await page.waitForTimeout(800);
    expect(await draws()).toBe(before);
    return before;
  };
  let last = await still();
  expect(last).toBeGreaterThan(0);
  for (const key of ['t01', 't04', 't07']) {
    await subject(page, key).click();
    const next = await still();
    expect(next).toBeGreaterThan(last);
    last = next;
  }
  await section(page).locator('[data-place-rotate="left"]').click();
  expect(await still()).toBeGreaterThan(last);
});

for (const colorScheme of ['light', 'dark'] as const) {
  for (const width of [320, 1280]) {
    test(`vues croisées, ${width} px, ${colorScheme} : ni défilement horizontal ni violation axe`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 800 });
      await open(page);
      await showColumn(page);
      for (const key of ['t01', 't02', 't04']) {
        await subject(page, key).click();
        await expect(subject(page, key)).toHaveAttribute('aria-pressed', 'true');
        await section(page).locator('details[data-position-table]').evaluate((d) => d.setAttribute('open', ''));
        await expectNoHorizontalScroll(page);
        const { violations } = await new AxeBuilder({ page }).include('[data-place]').analyze();
        expect(violations.map((v) => v.id)).toEqual([]);
      }
    });
  }
}

test('contrastes élevés : sélection et étoiles lisibles', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await open(page);
  await showColumn(page);
  const colorOf = (key: string) => subject(page, key).evaluate((n) => getComputedStyle(n).backgroundColor);
  await subject(page, 't01').click();
  expect(await colorOf('t01')).not.toBe(await colorOf('t04'));
  const star = subject(page, 't01').locator('[aria-hidden] span');
  expect(await star.evaluate((n) => getComputedStyle(n).color)).toBe(await subject(page, 't01').evaluate((n) => getComputedStyle(n).color));
});

test('au doigt, la page défile quand le geste part de la scène', { tag: '@parcours' }, async ({ page, isMobile }) => {
  test.skip(!isMobile, 'geste tactile : projet mobile');
  await open(page);
  await showColumn(page);
  const cdp = await page.context().newCDPSession(page);
  for (const key of [null, 't01']) {
    if (key) await subject(page, key).click();
    await canvas(page).evaluate((n) => n.scrollIntoView({ block: 'center' }));
    const box = (await canvas(page).boundingBox())!;
    const before = await page.evaluate(() => window.scrollY);
    // Événements tactiles un à un : `Input.synthesizeScrollGesture` ne défile aucune page sous Linux, même vide.
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height / 2);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 15; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 10 * i }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 80);
  }
});
