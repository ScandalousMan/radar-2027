// Explications fictives (018), rattachées à la banque fictive. `build:e2e` lit le même fichier pour
// savoir quelles questions portent un lien.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import type { Explanations } from '../../src/core/dataset';

export const EXPLANATIONS = JSON.parse(readFileSync(join(__dirname, 'explanations.json'), 'utf8')) as Explanations;

export const WITH_INFOGRAPHIC = EXPLANATIONS.explanations[0]!;
export const WITH_SITUATION = EXPLANATIONS.explanations[1]!;

/** Sert les explications et relève chaque demande : adresse complète et méthode. */
export async function serveExplanations(page: Page): Promise<string[]> {
  const requests: string[] = [];
  await page.route('**/data/explanations.json*', (route) => {
    requests.push(`${route.request().method()} ${new URL(route.request().url()).href.replace(/^https?:\/\/[^/]+/, '')}`);
    return route.fulfill({ json: EXPLANATIONS });
  });
  return requests;
}
