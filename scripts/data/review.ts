// pnpm data:review <candidat> <question> --by <contributeur> [--contest] [--date <YYYY-MM-DD>]
// (FR-018 à FR-020, US2 scénario 4).
// 011 : pnpm data:review <candidat> <candidat>-exe-NNN --by … relit un élément d'Exemplarité.
import { join } from 'node:path';
import { fail, info, parseCli, resolvePaths, runCli, today, usage, type DataPaths } from './lib/cli';
import { buildContext } from './lib/context';
import { editYamlListItems, positionId, setYamlKeys } from './lib/corpus';
import { allElements, elementHash, elementSourceRefs } from './lib/exemplarity';
import { positionHash } from './lib/positions';
import { ELEMENT_RULES, POSITION_RULES, runRules } from './lib/rules';

const HELP = `Usage :
  pnpm data:review <candidat> <question> --by <contributeur> [--contest] [--date <YYYY-MM-DD>] [--corpus <dossier>]
  pnpm data:review <candidat> <candidat>-exe-NNN --by <contributeur> [--date <YYYY-MM-DD>] [--corpus <dossier>]   (élément d'Exemplarité)`;

/** Rappel affiché avant la relecture de chaque élément : ce que la validation ne peut pas vérifier (011). */
export const ELEMENT_REMINDER = 'vérifier : identité, stade actuel, absence d’amnistie';

export type ReviewOptions = { candidate: string; question: string; by: string; contest?: boolean; date?: string };

/** Relit une position : `draft` → `reviewed` (ou `contested`), `contested` → `reviewed` (arbitrage). */
export function reviewPosition(paths: DataPaths, opts: ReviewOptions): { status: 'reviewed' | 'contested'; file: string } {
  const { ctx } = buildContext(paths);
  const id = positionId(opts.candidate, opts.question);
  const list = ctx.corpus.positions.get(opts.candidate);
  const position = list?.find((p) => p.question === opts.question);
  if (!position) fail(`Position introuvable : ${id}.`);
  if (!ctx.corpus.contributors.some((c) => c.id === opts.by)) fail(`Contributeur inconnu : ${opts.by}.`);
  if (opts.by === position.author) fail(`Le relecteur ne peut pas être l'auteur (${position.author}).`);
  if (position.status === 'reviewed') fail(`Position déjà relue : ${id}. La modifier la repasse en draft.`);
  if (position.status === 'contested' && opts.contest) fail(`Position déjà contestée : ${id}. Relire sans --contest pour trancher.`);

  const status = opts.contest ? 'contested' : 'reviewed';
  const reviewedAt = opts.date ?? today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt)) usage(`Date invalide : ${reviewedAt} (YYYY-MM-DD attendu).`);
  const reviewedHash = positionHash(position);

  // Simulation : les règles de la position doivent passer avec le nouvel état.
  Object.assign(position, { status, reviewer: opts.by, reviewedAt, reviewedHash });
  const concerned = new Set([id, ...position.sources]);
  const { violations } = runRules(ctx, POSITION_RULES);
  const blocking = violations.filter((v) => concerned.has(v.entity.id));
  if (blocking.length > 0) fail(`Relecture refusée pour ${id} :\n${blocking.map((v) => `  ✗ ${v.rule} ${v.entity.id} : ${v.message}`).join('\n')}`);

  const file = join(paths.corpusDir, 'positions', `${opts.candidate}.yaml`);
  // Édition sur le document YAML : commentaires et mise en forme du fichier conservés.
  let found = false;
  editYamlListItems(file, (entry) => {
    if (found || entry.get('question') !== opts.question) return false;
    found = true;
    setYamlKeys(entry, { status, reviewer: opts.by, reviewedAt, reviewedHash });
    return true;
  });
  if (!found) fail(`Position introuvable dans ${file}.`);
  return { status, file };
}

export type ElementReviewOptions = { candidate: string; element: string; by: string; date?: string };

/**
 * Relit un élément d'Exemplarité (011) : `draft` → `reviewed`, avec les mêmes champs qu'une position.
 * `show` reçoit le résumé de l'élément et le rappel avant toute décision.
 */
export function reviewElement(paths: DataPaths, opts: ElementReviewOptions, show: (line: string) => void = info): { status: 'reviewed'; file: string } {
  const { ctx } = buildContext(paths);
  const found = allElements(ctx.corpus).find(({ file, element }) => file === opts.candidate && element.id === opts.element);
  if (!found) fail(`Élément introuvable : ${opts.element} (exemplarite/${opts.candidate}.yaml).`);
  const e = found.element;
  show(`${e.id} : ${[e.category, e.stage, e.outcome].filter(Boolean).join(', ')} ; ${e.qualification} ; ${e.court} ; ${e.date.date}`);
  for (const s of e.sources) show(`  source ${s.source} (${s.nature})`);
  show(`  ${ELEMENT_REMINDER}`);

  if (!ctx.corpus.contributors.some((c) => c.id === opts.by)) fail(`Contributeur inconnu : ${opts.by}.`);
  if (opts.by === e.author) fail(`Le relecteur ne peut pas être l'auteur (${e.author}).`);
  if (e.status === 'reviewed') fail(`Élément déjà relu : ${e.id}. Le modifier demande de le repasser en draft.`);
  const reviewedAt = opts.date ?? today();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt)) usage(`Date invalide : ${reviewedAt} (YYYY-MM-DD attendu).`);
  const reviewedHash = elementHash(e);

  Object.assign(e, { status: 'reviewed', reviewer: opts.by, reviewedAt, reviewedHash });
  const concerned = new Set([e.id, ...elementSourceRefs(e).map((r) => r.source)]);
  const blocking = runRules(ctx, ELEMENT_RULES).violations.filter((v) => concerned.has(v.entity.id));
  if (blocking.length > 0) fail(`Relecture refusée pour ${e.id} :\n${blocking.map((v) => `  ✗ ${v.rule} ${v.entity.id} : ${v.message}`).join('\n')}`);

  const file = join(paths.corpusDir, 'exemplarite', `${opts.candidate}.yaml`);
  editYamlListItems(file, (entry) => {
    if (entry.get('id') !== opts.element) return false;
    setYamlKeys(entry, { status: 'reviewed', reviewer: opts.by, reviewedAt, reviewedHash });
    return true;
  });
  return { status: 'reviewed', file };
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseCli(
    argv,
    { by: { type: 'string' }, contest: { type: 'boolean' }, date: { type: 'string' }, corpus: { type: 'string' } },
    HELP,
  );
  const [candidate, question] = positionals;
  if (!candidate || !question || !values.by || positionals.length > 2) usage(HELP);
  if (/-exe-\d{3}$/.test(question)) {
    if (values.contest) usage(`--contest ne s'applique pas à un élément d'Exemplarité.\n\n${HELP}`);
    reviewElement(resolvePaths({ corpus: values.corpus }), { candidate, element: question, by: values.by, date: values.date });
    info(`Élément ${question} passé en reviewed par ${values.by}.`);
    return 0;
  }
  const r = reviewPosition(resolvePaths({ corpus: values.corpus }), { candidate, question, by: values.by, contest: values.contest, date: values.date });
  info(`Position ${positionId(candidate, question)} passée en ${r.status} par ${values.by}.`);
  return 0;
}

if (process.argv[1] && /review\.ts$/.test(process.argv[1])) void runCli(() => main(process.argv.slice(2)));
