// Bloc `vote` des sources de scrutin de l'Assemblée (014 US2), tiré de l'archive officielle.
// Une source n'en reçoit un que si un seul de ses candidats a voté pour, contre ou abstention,
// à la date de la source, dans un groupe identifié. Sinon la raison est rendue et rien n'est écrit.
import { isDeepStrictEqual } from 'node:util';
import { allSources } from '../corpus';
import type { Corpus, SourceVote } from '../schema';
import { assemblyScrutinRef, type Scrutin } from './scrutins';

export type Annotation = { file: string; source: string; vote: SourceVote } | { file: string; source: string; skipped: string };

export function annotations(corpus: Corpus, scrutins: readonly Scrutin[]): Annotation[] {
  const byRef = new Map(scrutins.map((s) => [`${s.legislature}/${s.number}`, s]));
  const out: Annotation[] = [];
  for (const { file, source } of allSources(corpus)) {
    const ref = assemblyScrutinRef(source.url);
    if (!ref) continue;
    const skip = (skipped: string) => out.push({ file, source: source.id, skipped });
    const s = byRef.get(`${ref.legislature}/${ref.number}`);
    if (!s) {
      skip('scrutin absent de l’archive en cache, ou sans aucun candidat');
      continue;
    }
    const voters = source.candidates.flatMap((c) => (s.votes[c] ? [[c, s.votes[c]] as const] : []));
    if (voters.length === 0) {
      skip(`${source.candidates.join(', ') || 'aucun candidat'} : absent du scrutin`);
      continue;
    }
    if (voters.length > 1) {
      skip(`plusieurs candidats ont voté (${voters.map(([c]) => c).join(', ')}) : une source par vote`);
      continue;
    }
    const [candidate, v] = voters[0]!;
    if (v.sense === 'non_votant') skip(`${candidate} : non votant`);
    else if (!/^PO[1-9]\d*$/.test(v.group.group)) skip(`groupe illisible dans l’archive (${v.group.group || 'vide'})`);
    else if (s.date !== source.publishedAt.date) skip(`date de la source ${source.publishedAt.date}, scrutin du ${s.date}`);
    else
      out.push({
        file,
        source: source.id,
        vote: {
          candidate,
          object: s.title,
          sense: v.sense,
          ...(v.corrected ? { corrected: true as const } : {}),
          group: v.group.group,
          split: { pour: v.group.pour, contre: v.group.contre, abstention: v.group.abstention },
        },
      });
  }
  return out;
}

/** Écarts entre le corpus et l'archive : bloc absent, différent, ou présent sans appui dans l'archive. */
export function annotationGaps(corpus: Corpus, list: readonly Annotation[]): string[] {
  const current = new Map(allSources(corpus).map(({ source }) => [source.id, source.vote]));
  return list.flatMap((a) => {
    const vote = current.get(a.source);
    if ('skipped' in a) return vote ? [`${a.source} : bloc vote présent, mais ${a.skipped}`] : [];
    if (!vote) return [`${a.source} : bloc vote absent`];
    return isDeepStrictEqual(vote, a.vote) ? [] : [`${a.source} : bloc vote différent de l’archive`];
  });
}
