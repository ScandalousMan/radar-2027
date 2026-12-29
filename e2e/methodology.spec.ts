import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { MAX_POSITION_GAPS } from '../src/core/summary/gaps';
import { SUMMARY_LIST_SIZE } from '../src/core/summary/summary';
import { TIGHT_RANKING_POINTS } from '../src/core/summary/tightness';
import { BANDS, MIN_THEME_QUESTIONS } from '../src/core/types';
import { EXPLANATIONS } from './fixtures/explanations';
import { msg } from './fixtures/published';

type Messages = {
  methodology: { title: string; rules: { title: string }; neutrality: { title: string }; inclusion: { title: string }; noVersion: string; report: { cta: string } };
};
type Main = { selectionRules?: number; minQuestionCoverage?: number; questions: unknown[]; themes: { label: string }[]; candidates: { id: string; name: string }[] };

const fr = JSON.parse(readFileSync(join(__dirname, '../src/i18n/messages/fr.json'), 'utf8')) as Messages;
const registry = JSON.parse(readFileSync(join(__dirname, '../public/data/versions.json'), 'utf8')) as { current: number };
const main: Main | null =
  registry.current > 0 ? (JSON.parse(readFileSync(join(__dirname, `../public/data/versions/${registry.current}/main.json`), 'utf8')) as Main) : null;

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

test.describe('page Méthodologie (FR-042 à FR-045, SC-007)', () => {
  test('répond, porte les règles, sans requête tierce ni cookie', async ({ page, context }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      if (!LOCAL_HOSTS.has(new URL(request.url()).hostname)) external.push(request.url());
    });
    const response = await page.goto('/methodologie');
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(fr.methodology.title);
    await expect(page.getByRole('heading', { level: 2, name: fr.methodology.rules.title })).toBeVisible();
    if (main) {
      await expect(page.getByRole('heading', { level: 2, name: fr.methodology.neutrality.title })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: fr.methodology.inclusion.title })).toBeVisible();
      await expect(page.getByRole('link', { name: fr.methodology.report.cta })).toHaveAttribute('href', /^https:\/\/github\.com\/.+\/issues\/new/);
    } else {
      await expect(page.getByText(fr.methodology.noVersion)).toBeVisible();
    }
    expect(external, 'aucune requête hors localhost').toEqual([]);
    expect(await context.cookies(), 'aucun cookie').toEqual([]);
  });

  test('calcul des résultats : formules, bandes et exemples A et B du cœur (005)', async ({ page }) => {
    await page.goto('/methodologie#calcul');
    const section = page.locator('#calcul');
    await expect(section.getByRole('heading', { level: 2, name: 'Calcul des résultats' })).toBeVisible();
    await expect(section).toContainText('très aligné');
    await expect(section).toContainText(msg('methodology.scoring.exampleA', { economie: 62, global: 62, coverage: 75, band: msg('results.band.rather-aligned') }));
    await expect(section).toContainText(msg('methodology.scoring.exampleB', { weighted: 70, priority: 50, global: 50, band: msg('results.band.mixed') }));
  });

  test('place parmi les candidats : positions, seuils et exemple du cœur (015, FR-025)', async ({ page }) => {
    await page.goto('/methodologie#place');
    const section = page.locator('#calcul');
    await expect(section.getByRole('heading', { level: 3, name: 'Votre place parmi les candidats' })).toBeVisible();
    await expect(section).toContainText(msg('methodology.scoring.placePosition', { min: 2 }));
    await expect(section).toContainText(/jusqu’à 20\s% de la distance.*jusqu’à 60\s%/);
    await expect(section).toContainText(/\+2, −2, −1 et \+2 donnent une position de 5\/8, soit «\snettement\s».*une position de 1\/6, soit «\sentre les deux\s».*accord avec lui est de 50\s%/);
    // L'avertissement de la fiche et ses trois causes (FR-019, FR-025).
    await expect(section).toContainText(msg('methodology.scoring.placeGap', { gap: 20 }));
  });

  test('résumé, écarts et classement serré : règles et constantes du cœur (017, FR-012)', async ({ page }) => {
    await page.goto('/methodologie#calcul');
    const section = page.locator('#calcul');
    const mixed = BANDS.findIndex((b) => b.band === 'mixed');
    const rules = [
      ['summaryTitle', 'summary', { size: SUMMARY_LIST_SIZE, min: MIN_THEME_QUESTIONS }],
      ['summaryTitle', 'summaryTies', {}],
      ['differencesTitle', 'differences', { max: MAX_POSITION_GAPS }],
      ['tightTitle', 'tight', { points: TIGHT_RANKING_POINTS, min: BANDS[mixed]!.min, max: BANDS[mixed - 1]!.min - 1 }],
    ] as const;
    for (const [title, body, values] of rules) {
      await expect(section.getByRole('heading', { level: 3, name: msg(`methodology.scoring.${title}`), exact: true })).toBeVisible();
      await expect(section).toContainText(msg(`methodology.scoring.${body}`, values));
    }
    await expect(section).toContainText('La règle est la même pour les candidats classés et non classés.');
  });

  test('couverture : questions renseignées en priorité, minimum k de la banque active (009)', async ({ page }) => {
    test.skip(main?.selectionRules !== 3, 'la version courante ne suit pas les règles de sélection 3');
    await page.goto('/methodologie');
    const section = page.locator('#couverture');
    await expect(section.getByRole('heading', { level: 2, name: msg('methodology.coverage.title') })).toBeVisible();
    await expect(section.getByTestId('coverage-bank')).toContainText(`Cette version compte ${main!.questions.length} questions`);
    await expect(section.getByTestId('coverage-bank')).toContainText(`au moins ${main!.minQuestionCoverage} candidat`);
    await expect(section).toContainText('pistes de recherche');
    await expect(page.locator('#choix-questions')).toContainText(msg('methodology.coverage.priorities'));
  });

  test('choix des questions : une question par enjeu, plancher par thème (007)', async ({ page }) => {
    test.skip(main?.selectionRules === undefined, 'la version courante suit les règles de sélection 1');
    await page.goto('/methodologie');
    const section = page.locator('#choix-questions');
    await expect(section.getByRole('heading', { level: 2, name: 'Choix des questions' })).toBeVisible();
    await expect(section).toContainText(msg('methodology.selection.subject'));
    if (main?.selectionRules === 4) {
      await expect(section).toContainText('En mode court, tout le monde répond aux mêmes questions, 2 par sujet.');
      await expect(section).toContainText('au moins 3 questions par sujet');
    } else await expect(section).toContainText('au moins 1 question en mode court et 3 questions en mode complet');
  });

  test('explications : préparation et grille publiée, après la neutralité des questions (018, FR-015)', async ({ page }) => {
    test.skip(!main, 'aucune version publiée');
    await page.goto('/methodologie');
    const section = page.locator('section[aria-labelledby="explications"]');
    await expect(section.getByRole('heading', { level: 2, name: msg('methodology.explanations.title') })).toBeVisible();
    await expect(section).toContainText(msg('methodology.explanations.body'));
    await expect(section.getByRole('listitem')).toHaveText(EXPLANATIONS.checklist.map((c) => c.text));
    await expect(page.locator('section[aria-labelledby="neutralite"] + section')).toHaveAttribute('aria-labelledby', 'explications');
  });

  test('accessible depuis le pied de page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: 'Méthodologie' }).click();
    await expect(page).toHaveURL(/\/methodologie$/);
  });

  test('thèmes dans l’ordre canonique et parcours en deux actions vers une source', async ({ page }) => {
    test.skip(!main, 'aucune version publiée');
    await page.goto('/methodologie');
    const themes = page.locator('section[aria-labelledby="themes"] ol > li div.font-medium');
    await expect(themes).toHaveText(main!.themes.map((t) => t.label));
    const first = main!.candidates[0]!;
    await page.getByRole('link', { name: new RegExp(first.name) }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(first.name);
    const source = page.locator('ul li a[target="_blank"][href^="http"]').first();
    await expect(source).toBeVisible();
  });
});
