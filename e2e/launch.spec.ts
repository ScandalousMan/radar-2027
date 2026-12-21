// Prêt au lancement (012, US1) : pied de page, mentions légales, confidentialité, contact et
// aperçu de partage (contracts/pages-and-metadata.md § 2 et § 3).
import { expect, test } from '@playwright/test';
import { expectNoHorizontalScroll } from './fixtures/layout';
import { msg, servePublished } from './fixtures/published';

const CONTACT = 'radar.presidentielle.2027@gmail.com';
const PAGES = ['/', '/questionnaire', '/resultats', '/methodologie', '/glossaire', '/journal', '/mentions-legales', '/confidentialite'];

test.describe('prêt au lancement', { tag: '@parcours' }, () => {
  test.beforeEach(async ({ page }) => {
    await servePublished(page);
  });

  test('liens du pied de page sur chaque page', async ({ page }) => {
    for (const path of PAGES) {
      const response = await page.goto(path);
      expect(response?.ok(), path).toBe(true);
      const footer = page.getByRole('navigation', { name: msg('common.footer.label') });
      await expect(footer.getByRole('link', { name: msg('common.footer.methodology') })).toHaveAttribute('href', '/methodologie');
      await expect(footer.getByRole('link', { name: msg('common.footer.journal') })).toHaveAttribute('href', '/journal');
      await expect(footer.getByRole('link', { name: msg('common.footer.legal') })).toHaveAttribute('href', '/mentions-legales');
      await expect(footer.getByRole('link', { name: msg('common.footer.privacy') })).toHaveAttribute('href', '/confidentialite');
      await expect(footer.getByRole('link', { name: msg('common.footer.contact') })).toHaveAttribute('href', `mailto:${CONTACT}`);
      for (const link of await footer.getByRole('link').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expectNoHorizontalScroll(page);
    }
  });

  test('journal des changements : version la plus récente en premier', async ({ page }) => {
    await page.goto('/journal');
    await expect(page.getByRole('heading', { level: 1, name: msg('journal.title') })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 }).last()).toContainText('Version 1,');
    await expect(page.getByRole('heading', { level: 2 }).first()).not.toContainText('Version 1,');
    await expectNoHorizontalScroll(page);
  });

  test('mentions légales : éditeur, hébergeur, contact', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: msg('common.footer.legal') }).click();
    await expect(page.getByRole('heading', { level: 1, name: msg('legal.title') })).toBeVisible();
    const main = page.getByRole('main');
    await expect(main).toContainText('Adrien Guémy');
    await expect(main).toContainText('Vercel Inc.');
    await expect(main).toContainText('440 N Barranca Avenue');
    await expect(main.getByRole('link', { name: CONTACT })).toHaveAttribute('href', `mailto:${CONTACT}`);
  });

  test('confidentialité : ce qui est mesuré, ce qui ne l’est pas, durée, opposition, contact', async ({ page }) => {
    await page.goto('/confidentialite');
    const main = page.getByRole('main');
    for (const key of ['measured.title', 'never.title', 'service.retention', 'service.cookies', 'optout.body', 'reports.github']) {
      await expect(main).toContainText(msg(`privacy.${key}`));
    }
    await expect(main.getByRole('link', { name: CONTACT })).toHaveAttribute('href', `mailto:${CONTACT}`);
  });

  test('aperçu de partage sur l’accueil et les résultats', async ({ page, request }) => {
    for (const path of ['/', '/resultats']) {
      await page.goto(path);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', /^https:\/\/radar-2027-six\.vercel\.app\//);
      const image = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(image).toMatch(/^https:\/\/radar-2027-six\.vercel\.app\//);
      const response = await request.get(new URL(image!).pathname);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');
    }
  });
});
