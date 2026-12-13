// Image d'aperçu de partage (012, R11, FR-003) : rendu ponctuel d'un gabarit HTML aux tokens du
// design system, capturé par Playwright, puis commité. Fichier statique : aucune donnée de
// parcours possible. Relancer après un changement de titre ou de tokens :
//   pnpm exec tsx scripts/og/render.ts
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import fr from '../../src/i18n/messages/fr.json';

const MAX_BYTES = 150 * 1024;
const APP = 'src/app';

// `@theme` n'est compris que par Tailwind : ses variables sont posées telles quelles sur `:root`.
const tokens = readFileSync('src/ui/tokens.css', 'utf8').replace('@theme {', ':root {');

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><style>
${tokens}
html { font-size: 32px; }
body { margin: 0; width: 1200px; height: 630px; box-sizing: border-box; display: flex; flex-direction: column;
  justify-content: space-between; padding: var(--spacing-10) var(--spacing-12); background: var(--color-bg);
  color: var(--color-fg); font-family: var(--font-sans); border-top: var(--spacing-3) solid var(--color-accent); box-sizing: border-box; }
p, h1 { margin: 0; }
.name { font-size: var(--text-xl); font-weight: var(--font-weight-semibold); color: var(--color-accent); }
h1 { font-size: var(--text-3xl); line-height: var(--leading-tight); font-weight: var(--font-weight-semibold); text-wrap: balance; }
.lead { text-wrap: pretty; margin-top: var(--spacing-3); font-size: var(--text-lg); line-height: var(--leading-normal); color: var(--color-fg-muted); }
.privacy { font-size: var(--text-sm); color: var(--color-fg-muted); border-top: var(--spacing-px) solid var(--color-border); padding-top: var(--spacing-4); }
</style><body>
<p class="name">${escape(fr.common.siteName)}</p>
<div><h1>${escape(fr.home.title)}</h1><p class="lead">${escape(fr.home.description)}</p></div>
<p class="privacy">${escape(fr.home.privacy)}</p>
</body></html>`;

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  const png = await page.screenshot({ type: 'png' });
  await browser.close();
  for (const name of ['opengraph-image', 'twitter-image']) {
    writeFileSync(`${APP}/${name}.png`, png);
    writeFileSync(`${APP}/${name}.alt.txt`, `${fr.common.siteName} — ${fr.home.title}`);
  }
  const { size } = statSync(`${APP}/opengraph-image.png`);
  if (size > MAX_BYTES) throw new Error(`image trop lourde : ${size} octets (maximum ${MAX_BYTES})`);
  console.log(`aperçu écrit : ${size} octets`);
}

void main();
