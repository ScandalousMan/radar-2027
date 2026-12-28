// pnpm data:explanations [--check] [--preview] [--date <YYYY-MM-DD>] [--corpus <dossier>] (spec 018, R1).
// Valide les explications (règle EXPL) puis écrit `public/data/explanations.json` : la grille et les
// explications relues. `--check` n'écrit rien et échoue si le fichier publié ne suit pas le corpus.
// `--preview` accepte aussi une explication à qui il manque seulement la relecture extérieure.
// Le fichier est hors versions : le publier n'impose pas de nouvelle version de banque.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { hasCache, openCache } from './lib/cache';
import { EXIT_FAILURE, EXIT_OK, fail, info, parseCli, resolvePaths, runCli, today, usage, warn, type DataPaths } from './lib/cli';
import { EXPLANATION_GRID_FILE, EXPLANATIONS_DIR, loadCorpus } from './lib/corpus';
import { buildPublishedExplanations, EXPLANATIONS_FILE_NAME, parsePublishedExplanations, sameExplanationsContent, serializeExplanations } from './lib/explanations';
import { checkExplanations } from './lib/rules/EXPL';
import { DEFAULT_THRESHOLDS } from './lib/schema';

const HELP = 'Usage : pnpm data:explanations [--check] [--preview] [--date <YYYY-MM-DD>] [--corpus <dossier>]';

export type ExplanationsResult = {
  kind: 'written' | 'unchanged' | 'in-sync' | 'out-of-sync';
  file: string;
  published: number;
  /** Questions publiées sans être relues jusqu'au bout (`--preview`). */
  previewed: string[];
  warnings: string[];
};

export function publishExplanations(paths: DataPaths, options: { check?: boolean; preview?: boolean; date?: string } = {}): ExplanationsResult {
  const { corpus, violations } = loadCorpus(paths.corpusDir);
  const schemaErrors = violations.filter((v) => v.entity.id.startsWith(`${EXPLANATIONS_DIR}/`) || v.entity.id.startsWith(EXPLANATION_GRID_FILE));
  if (schemaErrors.length > 0) fail(schemaErrors.map((v) => `✗ ${v.rule} ${v.entity.id} : ${v.message}`).join('\n'));
  if (!corpus.explanationGrid) fail(`grille absente : ${relative(process.cwd(), join(paths.corpusDir, EXPLANATION_GRID_FILE))}`);

  // Sans le contrôle du fichier publié, que cette commande sert justement à rétablir.
  const found = checkExplanations(
    {
      corpus,
      cache: hasCache(paths.cacheDir) ? openCache(paths.cacheDir) : undefined,
      thresholds: corpus.governance?.thresholds ?? DEFAULT_THRESHOLDS,
      today: today(),
    },
    { preview: options.preview },
  );
  const errors = found.filter((v) => v.severity === 'error');
  if (errors.length > 0) fail(['Explications non conformes :', ...errors.map((v) => `✗ ${v.rule} ${v.message}`)].join('\n'));

  const file = join(paths.publishedDir, EXPLANATIONS_FILE_NAME);
  const existing = existsSync(file) ? parsePublishedExplanations(readFileSync(file, 'utf8')) : null;
  const entries = corpus.explanations.map((f) => f.entry);
  const next = buildPublishedExplanations(entries, corpus.explanationGrid, options.date ?? today(), { preview: options.preview });
  const inSync = existing !== null && sameExplanationsContent(existing, next);
  const shown = new Set(next.explanations.map((e) => e.question));
  const result = {
    file,
    published: next.explanations.length,
    previewed: entries.filter((e) => e.status !== 'reviewed' && shown.has(e.question)).map((e) => e.question),
    warnings: found.filter((v) => v.severity === 'warning').map((v) => v.message),
  };

  if (options.check) return { kind: inSync ? 'in-sync' : 'out-of-sync', ...result };
  // Contenu inchangé : la date de mise à jour n'est pas réécrite (aucun diff inutile).
  if (inSync) return { kind: 'unchanged', ...result };
  mkdirSync(paths.publishedDir, { recursive: true });
  writeFileSync(file, serializeExplanations(next), 'utf8');
  return { kind: 'written', ...result };
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseCli(argv, { check: { type: 'boolean' }, preview: { type: 'boolean' }, date: { type: 'string' }, corpus: { type: 'string' } }, HELP);
  if (positionals.length > 0) usage(HELP);
  if (values.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) usage(`date YYYY-MM-DD attendue\n\n${HELP}`);
  const result = publishExplanations(resolvePaths({ corpus: values.corpus }), { check: values.check, preview: values.preview, date: values.date });
  for (const message of result.warnings) warn(`⚠ ${message}`);
  for (const question of result.previewed) warn(`⚠ ${question} : prévisualisation, relecture à terminer avant la fusion`);
  const shown = relative(process.cwd(), result.file);
  const count = `${result.published} explication(s)`;
  switch (result.kind) {
    case 'in-sync':
      info(`${shown} suit le corpus (${count}).`);
      return EXIT_OK;
    case 'out-of-sync':
      warn(`${shown} ne suit pas le corpus : lancer pnpm data:explanations.`);
      return EXIT_FAILURE;
    case 'unchanged':
      info(`${shown} déjà à jour (${count}).`);
      return EXIT_OK;
    case 'written':
      info(`${shown} écrit : ${count}.`);
      return EXIT_OK;
  }
}

if (process.argv[1] && /explanations\.ts$/.test(process.argv[1])) void runCli(() => main(process.argv.slice(2)));
