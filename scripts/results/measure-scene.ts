// Mesure le chargement de la scène (015, SC-007) : poids compressé du moteur et durée, en 4G simulée,
// entre l'arrivée de la section à l'écran et la première image de la colonne, boutons utilisables.
// Usage : pnpm build, puis pnpm start:static dans un autre terminal, puis
//   pnpm tsx scripts/results/measure-scene.ts [--runs 5] [--base http://localhost:3000]
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, type Browser } from '@playwright/test';

/** 4G courante (WebPageTest) : 9 Mbit/s, 170 ms aller-retour. 4G lente (Lighthouse) : 1,6 Mbit/s, 150 ms. */
const NETWORKS = [
  { name: '4G', kbps: 9000, latency: 170 },
  { name: '4G lente', kbps: 1600, latency: 150 },
];
/** Processeur ralenti quatre fois : téléphone de milieu de gamme. */
const CPU_SLOWDOWN = 4;

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? fallback) : fallback;
}

async function visit(browser: Browser, url: string, network: (typeof NETWORKS)[number]) {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: network.latency, downloadThroughput: (network.kbps * 1000) / 8, uploadThroughput: (network.kbps * 1000) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
    await page.goto(url, { waitUntil: 'networkidle' });
    const scripts = new Set<string>();
    let bytes = 0;
    cdp.on('Network.responseReceived', (e) => {
      if (e.type === 'Script') scripts.add(e.requestId);
    });
    cdp.on('Network.loadingFinished', (e) => {
      if (scripts.has(e.requestId)) bytes += e.encodedDataLength;
    });
    // Durée relevée dans la page : du défilement au premier nom placé, donc après la première image.
    const ms = await page.evaluate(
      () =>
        new Promise<number>((resolve, reject) => {
          const section = document.querySelector('[data-place]')!;
          if (section.querySelector('canvas')?.clientWidth) reject(new Error('scène déjà affichée'));
          const start = performance.now();
          section.querySelector('[data-place-scene]')!.scrollIntoView();
          // Fonction anonyme : tsx ajoute aux fonctions nommées un appel inconnu de la page.
          const timer = setInterval(() => {
            const label = section.querySelector<HTMLElement>('[data-scene-name]');
            if (!label?.offsetParent || !label.style.transform) return;
            clearInterval(timer);
            resolve(performance.now() - start);
          }, 4);
        }),
    );
    return { ms, bytes, files: scripts.size };
  } finally {
    await context.close();
  }
}

async function main() {
  const runs = Number(arg('runs', '5'));
  if (!Number.isInteger(runs) || runs < 1) throw new Error('--runs : entier positif attendu');
  const fixture = JSON.parse(await readFile(path.join(process.cwd(), 'src/lib/results/replay-v8.fixture.json'), 'utf8')) as { cases: { mode: string; fragment: string }[] };
  const url = `${arg('base', 'http://localhost:3000')}/resultats${fixture.cases.find((c) => c.mode === 'full')!.fragment}`;
  // Comme dans playwright.config.ts : rien n'atteint la mesure d'audience.
  const browser = await chromium.launch({ args: ['--host-resolver-rules=MAP gateway.umami.is 127.0.0.1:9'] });
  try {
    for (const network of NETWORKS) {
      const results = [];
      for (let i = 0; i < runs; i++) results.push(await visit(browser, url, network));
      const sorted = results.map((r) => r.ms).sort((a, b) => a - b);
      const last = results.at(-1)!;
      console.log(`${network.name}, processeur ÷ ${CPU_SLOWDOWN} : ${results.map((r) => r.ms.toFixed(0)).join(', ')} ms ; médiane ${sorted[sorted.length >> 1]!.toFixed(0)} ; moteur ${(last.bytes / 1024).toFixed(1)} Ko, ${last.files} fichier(s)`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
