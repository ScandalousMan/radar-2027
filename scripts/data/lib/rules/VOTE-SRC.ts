// VOTE-SRC (spec 014 US2) : le bloc `vote` d'une source et la table des groupes de l'Assemblée.
// Erreurs :
// - `vote` sur une source qui n'est pas une page de scrutin de l'Assemblée (`/dyn/<n>/scrutins/<numéro>`) ;
// - `vote.candidate` absent de `candidates`, date de publication qui n'est pas au jour près ;
// - groupe absent de `groupes-parlementaires.yaml`, ou d'une autre législature que le scrutin ;
// - dans la table : identifiant en double, `verifiedOn` qui n'est pas un scrutin de la même législature.
// Le sens et les décomptes ne sont pas recontrôlés ici : l'archive n'est pas versionnée ;
// `pnpm data:votes annotate --check` les compare à l'archive locale (SC-001).
import { allSources } from '../corpus';
import { assemblyScrutinRef } from '../votes/scrutins';
import { violation, type Rule, type Violation } from './types';

export const VOTE_SRC: Rule = {
  code: 'VOTE-SRC',
  run({ corpus }) {
    const out: Violation[] = [];
    const groups = new Map<string, number>();
    for (const g of corpus.assemblyGroups ?? []) {
      const v = (message: string) => out.push(violation('VOTE-SRC', 'file', `groupes-parlementaires/${g.id}`, message));
      if (groups.has(g.id)) v(`${g.id} en double`);
      groups.set(g.id, g.legislature);
      if (assemblyScrutinRef(g.verifiedOn)?.legislature !== g.legislature) v(`${g.id} : verifiedOn doit être une page de scrutin de la ${g.legislature}e législature`);
    }
    for (const { source } of allSources(corpus)) {
      const vote = source.vote;
      if (!vote) continue;
      const v = (message: string) => out.push(violation('VOTE-SRC', 'source', source.id, `${source.id} : ${message}`));
      const ref = assemblyScrutinRef(source.url);
      if (!ref) {
        v('bloc vote sur une source qui n’est pas une page de scrutin de l’Assemblée nationale');
        continue;
      }
      if (!source.candidates.includes(vote.candidate)) v(`vote de ${vote.candidate}, absent de candidates`);
      if (source.publishedAt.precision !== 'day') v('date du scrutin attendue au jour près (publishedAt)');
      const legislature = groups.get(vote.group);
      if (legislature === undefined) v(`groupe ${vote.group} absent de groupes-parlementaires.yaml`);
      else if (legislature !== ref.legislature) v(`groupe ${vote.group} de la ${legislature}e législature, scrutin de la ${ref.legislature}e`);
    }
    return out;
  },
};
