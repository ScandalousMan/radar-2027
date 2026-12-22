// pnpm data:votes fetch|search|annotate (014) : scrutins publics de l'Assemblée nationale.
// `fetch` télécharge les archives officielles dans le cache local (jamais versionné) ; `search`
// liste les votes nominatifs d'un candidat sur un sujet (pistes seulement) ; `annotate` écrit le
// bloc `vote` des sources de scrutin déjà enregistrées (objet, sens, groupe), `--check` le compare.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { fail, info, parseCli, resolvePaths, runCli, today, usage, type DataPaths } from './lib/cli';
import { Document } from 'yaml';
import { editYamlListItems, loadCorpus } from './lib/corpus';
import { annotationGaps, annotations, type Annotation } from './lib/votes/annotate';
import type { FetchLike } from './source';
import { LEGISLATURES, parseScrutin, searchLeads, type Lead, type Legislature, type Scrutin } from './lib/votes/scrutins';
import { readZip } from './lib/votes/zip';

const HELP = `Usage :
  pnpm data:votes fetch [--legislature <15|16|17>]… [--corpus <dossier>]
  pnpm data:votes search --candidate <id> --term <texte> [--term <texte>]… [--whole] [--limit <n>] [--json] [--corpus <dossier>]
  pnpm data:votes annotate [--check] [--corpus <dossier>]`;

const BASE = 'https://data.assemblee-nationale.fr/static/openData/repository';
export const ARCHIVES: Record<Legislature, string> = {
  '15': `${BASE}/15/loi/scrutins/Scrutins_XV.json.zip`,
  '16': `${BASE}/16/loi/scrutins/Scrutins.json.zip`,
  '17': `${BASE}/17/loi/scrutins/Scrutins.json.zip`,
};

type Meta = { url: string; fetchedAt: string; sha256: string; scrutins: number };
export const votesDir = (paths: DataPaths) => join(dirname(paths.cacheDir), 'scrutins');

function parseLegislatures(values: readonly string[] | undefined): Legislature[] {
  for (const v of values ?? []) if (!LEGISLATURES.includes(v as Legislature)) usage(`Législature inconnue : ${v} (15, 16 ou 17).`);
  return values?.length ? (values as Legislature[]) : [...LEGISLATURES];
}

export async function fetchArchives(paths: DataPaths, legislatures: readonly Legislature[], fetcher: FetchLike = fetch as unknown as FetchLike, date = today()): Promise<Meta[]> {
  const dir = votesDir(paths);
  mkdirSync(dir, { recursive: true });
  return Promise.all(
    legislatures.map(async (l) => {
      const url = ARCHIVES[l];
      const response = await fetcher(url, { redirect: 'follow' });
      if (!response.ok) fail(`Archive inaccessible (${response.status}) : ${url}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      const scrutins = [...readZip(buffer)].filter((e) => e.name.endsWith('.json')).length;
      if (scrutins === 0) fail(`Archive sans scrutin : ${url}`);
      const meta: Meta = { url, fetchedAt: date, sha256: `sha256:${createHash('sha256').update(buffer).digest('hex')}`, scrutins };
      writeFileSync(join(dir, `${l}.zip`), buffer);
      writeFileSync(join(dir, `${l}.json`), `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
      return meta;
    }),
  );
}

/** Change quand la projection d'un scrutin change, pour ne jamais relire un index périmé. */
const INDEX_FORMAT = 1;

/**
 * Scrutins en cache où au moins un candidat est cité. La projection est gardée dans un index local,
 * valable pour ces archives et ces identifiants seulement ; il se reconstruit de lui-même.
 */
export function loadScrutins(paths: DataPaths, actors: ReadonlyMap<string, string>): Scrutin[] {
  const dir = votesDir(paths);
  const present = LEGISLATURES.filter((l) => existsSync(join(dir, `${l}.zip`)) && existsSync(join(dir, `${l}.json`)));
  if (present.length === 0) fail('Aucune archive en cache : lancer « pnpm data:votes fetch ».');
  const hashes = present.map((l) => (JSON.parse(readFileSync(join(dir, `${l}.json`), 'utf8')) as Meta).sha256);
  const key = JSON.stringify([INDEX_FORMAT, hashes, [...actors].sort()]);
  const indexFile = join(dir, 'index.json');
  if (existsSync(indexFile)) {
    const index = JSON.parse(readFileSync(indexFile, 'utf8')) as { key: string; scrutins: Scrutin[] };
    if (index.key === key) return index.scrutins;
  }
  const ids = [...actors.keys()];
  const scrutins = present.flatMap((l) =>
    [...readZip(readFileSync(join(dir, `${l}.zip`)))].flatMap((entry) => {
      if (!entry.name.endsWith('.json')) return [];
      const raw = entry.read().toString('utf8');
      // Filtre avant analyse : beaucoup de scrutins ne citent aucun candidat.
      return ids.some((id) => raw.includes(`"${id}"`)) ? [parseScrutin(JSON.parse(raw), actors)] : [];
    }),
  );
  writeFileSync(indexFile, JSON.stringify({ key, scrutins }), 'utf8');
  return scrutins;
}

export function search(paths: DataPaths, candidate: string, terms: readonly string[]): Lead[] {
  const { corpus } = loadCorpus(paths.corpusDir);
  const known = corpus.candidates.find((c) => c.id === candidate);
  if (!known) usage(`Candidat inconnu : ${candidate}.`);
  if (!known.assembleeId) fail(`${known.name} n'a pas d'identifiant de député (assembleeId) : aucun vote nominatif à chercher.`);
  const { actors } = actorsOf(paths);
  return searchLeads(loadScrutins(paths, actors), candidate, terms);
}

function actorsOf(paths: DataPaths) {
  const { corpus } = loadCorpus(paths.corpusDir);
  return { corpus, actors: new Map(corpus.candidates.flatMap((c) => (c.assembleeId ? [[c.assembleeId, c.id] as const] : []))) };
}

/** Bloc `vote` de chaque source de scrutin de l'Assemblée ; écrit dans le corpus sauf `check`. */
export function annotate(paths: DataPaths, options: { check?: boolean } = {}): { list: Annotation[]; gaps: string[]; written: number } {
  const { corpus, actors } = actorsOf(paths);
  const list = annotations(corpus, loadScrutins(paths, actors));
  const gaps = annotationGaps(corpus, list);
  let written = 0;
  if (!options.check) {
    const votes = new Map(list.flatMap((a) => ('vote' in a ? [[a.source, a] as const] : [])));
    const doc = new Document();
    for (const file of new Set([...votes.values()].map((a) => a.file))) {
      editYamlListItems(join(paths.corpusDir, 'sources', `${file}.yaml`), (item) => {
        const a = votes.get(String(item.get('id')));
        const current = corpus.sources.get(file)?.find((s) => s.id === a?.source)?.vote;
        if (!a || isDeepStrictEqual(current, a.vote)) return false;
        item.set('vote', doc.createNode(a.vote));
        written += 1;
        return true;
      });
    }
  }
  return { list, gaps, written };
}

export function renderLead(lead: Lead): string {
  const { group } = lead.vote;
  const flags = [lead.whole ? 'ensemble du texte' : 'article ou amendement', lead.deletion ? 'SUPPRESSION OU REJET : sens à inverser' : '', lead.vote.corrected ? 'MISE AU POINT : à vérifier sur la page' : ''].filter(Boolean).join(' ; ');
  return `${lead.date}  ${lead.vote.sense.toUpperCase()}  ${lead.title}\n    ${flags} ; groupe : ${group.pour} pour, ${group.contre} contre, ${group.abstention} abst.\n    ${lead.url}`;
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseCli(
    argv,
    {
      legislature: { type: 'string', multiple: true },
      candidate: { type: 'string' },
      term: { type: 'string', multiple: true },
      whole: { type: 'boolean' },
      check: { type: 'boolean' },
      json: { type: 'boolean' },
      limit: { type: 'string' },
      corpus: { type: 'string' },
    },
    HELP,
  );
  const paths = resolvePaths({ corpus: values.corpus });
  const [command, ...rest] = positionals;
  if (rest.length > 0) usage(HELP);
  if (command === 'fetch') {
    for (const m of await fetchArchives(paths, parseLegislatures(values.legislature))) info(`${m.scrutins} scrutins : ${m.url} (${m.sha256.slice(0, 19)}…)`);
    return 0;
  }
  if (command === 'annotate') {
    const { list, gaps, written } = annotate(paths, { check: values.check });
    for (const a of list) if ('skipped' in a) info(`– ${a.source} : ${a.skipped}`);
    info(`${list.filter((a) => 'vote' in a).length} source(s) de scrutin annotable(s), ${list.filter((a) => 'skipped' in a).length} écartée(s).`);
    if (values.check) {
      for (const g of gaps) info(`✗ ${g}`);
      if (gaps.length > 0) fail(`${gaps.length} écart(s) entre le corpus et l'archive.`);
      info('Blocs vote conformes à l’archive.');
    } else info(`${written} bloc(s) vote écrit(s).`);
    return 0;
  }
  if (command !== 'search' || !values.candidate || !values.term?.length) return usage(HELP);
  if (values.limit !== undefined && !/^\d+$/.test(values.limit)) usage(`--limit attend un entier : ${values.limit}.`);
  const limit = values.limit === undefined ? 20 : Number(values.limit);
  const leads = search(paths, values.candidate, values.term).filter((l) => !values.whole || l.whole);
  const shown = leads.slice(0, limit);
  if (values.json) {
    info(JSON.stringify(shown, null, 2));
    return 0;
  }
  info(`${leads.length} vote(s) trouvé(s)${leads.length > shown.length ? `, ${shown.length} affichés` : ''}. Pistes à ouvrir et à lire, jamais des positions.`);
  for (const lead of shown) info(renderLead(lead));
  return 0;
}

if (process.argv[1] && /votes\.ts$/.test(process.argv[1])) void runCli(() => main(process.argv.slice(2)));
