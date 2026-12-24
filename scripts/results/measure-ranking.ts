// Mesure l'affichage du classement en mode complet (015, SC-006) : durée entre la navigation et la
// première ligne du classement, et JavaScript transféré (compressé), sur l'export statique.
// Usage : pnpm build, puis pnpm start:static dans un autre terminal, puis
//   pnpm tsx scripts/results/measure-ranking.ts [--runs 5] [--base http://localhost:3000]
// La machine doit être au repos : ni build ni test pendant la mesure. Une première visite, non
// comptée, chauffe le serveur ; chaque visite suivante part d'un contexte neuf, donc sans cache.
import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { chromium, type Browser } from '@playwright/test';

const ROW = '[data-open-candidate]';

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? fallback) : fallback;
}

async function visit(browser: Browser, url: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  try {
    const page = await context.newPage();
    // Durée relevée dans la page, au moment où la ligne entre dans le document.
    await page.addInitScript((selector) => {
      const observer = new MutationObserver(() => {
        if (!document.querySelector(selector)) return;
        observer.disconnect();
        (window as unknown as { rankingAt: number }).rankingAt = performance.now();
      });
      observer.observe(document, { childList: true, subtree: true });
    }, ROW);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    const scripts = new Set<string>();
    let bytes = 0;
    cdp.on('Network.responseReceived', (e) => {
      if (e.type === 'Script') scripts.add(e.requestId);
    });
    cdp.on('Network.loadingFinished', (e) => {
      if (scripts.has(e.requestId)) bytes += e.encodedDataLength;
    });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.locator(ROW).first().waitFor();
    const ms = await page.evaluate(() => (window as unknown as { rankingAt: number }).rankingAt);
    return { ms, bytes, files: scripts.size };
  } finally {
    await context.close();
  }
}

async function main() {
  const runs = Number(arg('runs', '5'));
  if (!Number.isInteger(runs) || runs < 1) throw new Error('--runs : entier positif attendu');
  const fixture = JSON.parse(await readFile(path.join(process.cwd(), 'src/lib/results/replay-v8.fixture.json'), 'utf8')) as { cases: { id: string; mode: string; fragment: string }[] };
  const link = fixture.cases.find((c) => c.mode === 'full')!;
  const url = `${arg('base', 'http://localhost:3000')}/resultats${link.fragment}`;
  // Comme dans playwright.config.ts : rien n'atteint la mesure d'audience.
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP gateway.umami.is 127.0.0.1:9'] });
  try {
    await visit(browser, url);
    const load = os.loadavg()[0]!;
    const results = [];
    for (let i = 0; i < runs; i++) results.push(await visit(browser, url));
    const sorted = results.map((r) => r.ms).sort((a, b) => a - b);
    const mid = sorted.length >> 1;
    const median = sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
    const last = results.at(-1)!;
    console.log(`lien ${link.id} ; ${os.cpus()[0]?.model}, Node ${process.version}, Chromium ${browser.version()}, charge ${load.toFixed(1)}`);
    console.log(`durées (ms) : ${results.map((r) => r.ms.toFixed(0)).join(', ')} ; médiane ${median.toFixed(0)}`);
    console.log(`JavaScript transféré : ${(last.bytes / 1024).toFixed(1)} Ko, ${last.files} fichiers`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
