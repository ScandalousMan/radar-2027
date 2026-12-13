import { defineConfig, devices } from '@playwright/test';

/**
 * Tests de bout en bout contre l'export statique (`out/`) servi localement (R6, FR-020).
 * - `chromium` : toute la suite ; `webServer` lance `pnpm start:static`.
 * - `mobile` (012, FR-002) : 375 × 812 tactile, seulement les tests étiquetés `@parcours`.
 * - `preview` : défini seulement si `PREVIEW_URL` est renseigné (local), vérifie les en-têtes
 *   de sécurité d'une prévisualisation ou de la production (SC-010), sans serveur local.
 */
const previewUrl = process.env.PREVIEW_URL;
const isCi = Boolean(process.env.CI);
// 012 : aucun test n'atteint Umami, même sans interception `page.route` (contrat pages § 6).
const launchOptions = { args: ['--host-resolver-rules=MAP gateway.umami.is 127.0.0.1:9'] };

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: 1,
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /headers\.spec\.ts$/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000', launchOptions },
    },
    {
      name: 'mobile',
      testIgnore: /headers\.spec\.ts$/,
      grep: /@parcours/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, baseURL: 'http://localhost:3000', launchOptions },
    },
    ...(previewUrl
      ? [
          {
            name: 'preview',
            testMatch: /headers\.spec\.ts$/,
            use: { baseURL: previewUrl },
          },
        ]
      : []),
  ],
  webServer: {
    command: 'pnpm start:static',
    url: 'http://localhost:3000',
    reuseExistingServer: !isCi,
    timeout: 60_000,
  },
});
