// pnpm data:core propose [--write] | report [--corpus] (spec 010, plan § Contrats de commande).
// propose : proposition déterministe de banque cœur (FR-005) → data/reports/banque-coeur-proposition.md ;
//           --write crée data/corpus/banque-coeur.yaml s'il n'existe pas.
// report  : rapport des paires et missions (FR-008) → data/reports/banque-coeur.{json,md}.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fail, info, parseCli, resolvePaths, runCli, today, usage, versionedReportsDir, type DataPaths } from './lib/cli';
import { buildContext } from './lib/context';
import {
  computeCoreReport,
  CORE_REPORT_FILE_NAME,
  coreTarget,
  currentCore,
  declaredCandidates,
  proposeCoreBank,
  renderCoreMarkdown,
  serializeCoreReport,
  type CoreProposal,
  type CoreReport,
} from './lib/core-bank';
import { writeYaml } from './lib/corpus';

const HELP = 'Usage : pnpm data:core propose [--write] [--date <YYYY-MM-DD>] | pnpm data:core report   [--corpus <dossier>]';

function labelsOf(paths: DataPaths) {
  const { ctx } = buildContext(paths, { noCache: true });
  const labels = new Map<string, string>([...ctx.corpus.themes.map((t) => [t.id, t.label] as const), ...ctx.corpus.candidates.map((c) => [c.id, c.name] as const)]);
  return { ctx, labels };
}

export function propose(paths: DataPaths, opts: { write?: boolean; date?: string } = {}): { proposal: CoreProposal; files: string[] } {
  const { ctx, labels } = labelsOf(paths);
  const proposal = proposeCoreBank(ctx.corpus);
  const current = new Set(currentCore(ctx.corpus.coreBank ?? []).map((e) => e.question));
  const proposed = new Set(proposal.questions.map((q) => q.id));
  const target = coreTarget(declaredCandidates(ctx.corpus).length);
  const lines = [
    '# Banque cœur — proposition',
    '',
    `Règle FR-005 : au moins 4 enjeux distincts par thème par couverture décroissante, puis complément jusqu’à 100 ; couverture sans cache sur ${declaredCandidates(ctx.corpus).length} candidats déclarés (objectif ${target}).`,
    '',
    '| Thème | Question | Couverture | Dans la liste en vigueur |',
    '|---|---|---|---|',
    ...[...proposal.questions]
      .sort((a, b) => (a.theme < b.theme ? -1 : a.theme > b.theme ? 1 : b.coverage - a.coverage))
      .map((q) => `| ${labels.get(q.theme) ?? q.theme} | ${q.id} | ${q.coverage} | ${ctx.corpus.coreBank ? (current.has(q.id) ? 'oui' : 'non') : '—'} |`),
    '',
  ];
  if (ctx.corpus.coreBank) {
    const extra = [...current].filter((id) => !proposed.has(id)).sort();
    lines.push('## Écarts : dans la liste, hors proposition', '', ...(extra.length ? extra.map((id) => `- ${id}`) : ['(aucun)']), '');
  }
  const dir = versionedReportsDir(paths);
  mkdirSync(dir, { recursive: true });
  const md = join(dir, 'banque-coeur-proposition.md');
  writeFileSync(md, lines.join('\n'), 'utf8');
  const files = [md];
  if (opts.write) {
    const file = join(paths.corpusDir, 'banque-coeur.yaml');
    if (existsSync(file)) fail(`${file} existe déjà : modifier la liste par revue de code.`);
    const date = opts.date ?? today();
    writeYaml(
      file,
      proposal.questions.map((q) => ({ question: q.id, addedAt: date })),
    );
    files.push(file);
  }
  return { proposal, files };
}

export function report(paths: DataPaths): { report: CoreReport; files: string[] } {
  const { ctx, labels } = labelsOf(paths);
  if (!ctx.corpus.coreBank) fail('Banque cœur absente : data/corpus/banque-coeur.yaml (pnpm data:core propose --write).');
  const r = computeCoreReport(ctx.corpus, ctx.research);
  const dir = versionedReportsDir(paths);
  mkdirSync(dir, { recursive: true });
  const json = join(dir, CORE_REPORT_FILE_NAME);
  const md = join(dir, 'banque-coeur.md');
  writeFileSync(json, serializeCoreReport(r), 'utf8');
  writeFileSync(md, renderCoreMarkdown(r, labels), 'utf8');
  return { report: r, files: [json, md] };
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseCli(argv, { write: { type: 'boolean' }, date: { type: 'string' }, corpus: { type: 'string' } }, HELP);
  const [cmd, ...rest] = positionals;
  if (rest.length > 0) usage(HELP);
  const paths = resolvePaths({ corpus: values.corpus });
  if (cmd === 'propose') {
    if (values.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(values.date)) usage(`Date invalide : ${values.date}.`);
    const { proposal, files } = propose(paths, { write: values.write, date: values.date });
    info(`Proposition : ${proposal.questions.length} questions.`);
    info(`Fichiers : ${files.join(', ')}.`);
    return 0;
  }
  if (cmd === 'report') {
    const { report: r, files } = report(paths);
    info(`Banque cœur : ${r.size} questions, ${r.atTarget} à l’objectif (${r.target}/${r.declared}), ${r.pairs.filter((p) => p.state === 'open').length} paires ouvertes, ${r.missions.length} missions.`);
    info(`Fichiers : ${files.join(', ')}.`);
    return 0;
  }
  usage(HELP);
  return 2;
}

if (process.argv[1] && /core\.ts$/.test(process.argv[1])) void runCli(() => main(process.argv.slice(2)));
