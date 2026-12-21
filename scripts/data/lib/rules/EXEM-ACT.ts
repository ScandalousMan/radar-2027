// EXEM-ACT (011 FR-011, FR-016, research.md R8) : aucun fait sans acte judiciaire attesté.
//   (1) une décision ou un communiqué officiel, ou deux sources de presse de domaines distincts ;
//   (2) une enquête ou une information judiciaire exige une annonce officielle, appuyée sur un
//       communiqué, ou sur la presse si elle cite la communication officielle (quote) ;
//   (3) la condamnation de la personne soutenue s'appuie sur une décision ;
//   (4) sources du registre de type `fait_judiciaire`, toutes listées avec leur nature ;
//   (5) une position politique ne cite jamais une source `fait_judiciaire`.
// Les domaines agrégateurs sont refusés par SRC-AGGREGATOR, qui couvre tout le registre.
import { allPositions, positionId } from '../corpus';
import { allElements, elementSourceRefs } from '../exemplarity';
import { sourceIndex } from '../positions';
import { violation, type Rule, type Violation } from './types';

const CODE = 'EXEM-ACT';

/** Suffixes publics à deux niveaux courants ; ailleurs, le domaine enregistrable a deux étiquettes. */
const TWO_LEVEL_SUFFIXES = new Set(['gouv.fr', 'asso.fr', 'com.fr', 'nom.fr', 'co.uk', 'org.uk', 'gov.uk', 'com.au']);

/**
 * Domaine enregistrable d'une adresse (`www.exemple.fr` et `video.exemple.fr` → `exemple.fr`).
 * Un suffixe absent de la liste fait confondre deux domaines, jamais l'inverse : l'erreur refuse.
 */
export function registrableDomain(url: string): string | null {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
  const labels = host.split('.');
  return labels.slice(TWO_LEVEL_SUFFIXES.has(labels.slice(-2).join('.')) ? -3 : -2).join('.');
}

export const EXEM_ACT: Rule = {
  code: CODE,
  run({ corpus }) {
    const out: Violation[] = [];
    const index = sourceIndex(corpus);

    for (const { element: e } of allElements(corpus)) {
      const v = (n: number, message: string) => out.push(violation(CODE, 'element', e.id, `(${n}) ${message}`));
      const natureOf = new Map(e.sources.map((s) => [s.source, s.nature]));

      const official = e.sources.some((s) => s.nature !== 'presse');
      const press = new Set(
        e.sources
          .filter((s) => s.nature === 'presse')
          .map((s) => index.get(s.source)?.url)
          .map((url) => (url ? registrableDomain(url) : null))
          .filter((d) => d !== null),
      );
      if (!official && press.size < 2) v(1, `acte non attesté : ni décision ni communiqué officiel, et ${press.size} domaine(s) de presse distinct(s) (2 attendus)`);

      if (e.stage === 'enquete_annoncee' || e.stage === 'information_judiciaire') {
        if (!e.officialAnnouncement) v(2, `${e.stage} sans annonce officielle du parquet ou de la juridiction (officialAnnouncement)`);
      }
      if (e.officialAnnouncement) {
        const nature = natureOf.get(e.officialAnnouncement.source);
        if (nature === 'presse' && !e.officialAnnouncement.quote) v(2, 'annonce officielle rapportée par la presse sans citation de la communication (quote)');
        if (nature === 'decision') v(2, 'annonce officielle appuyée sur une décision : communiqué officiel, ou presse qui le cite, attendu');
      }

      if (e.support && natureOf.has(e.support.supported.source) && natureOf.get(e.support.supported.source) !== 'decision')
        v(3, `condamnation de la personne soutenue appuyée sur une source ${natureOf.get(e.support.supported.source)} : décision attendue`);

      const cited = new Map(elementSourceRefs(e).map((r) => [r.source, r.where]));
      for (const [id, where] of cited) {
        if (!natureOf.has(id)) v(4, `source ${id} (${where}) absente de sources, donc sans nature`);
        const kind = index.get(id)?.kind;
        if (kind !== undefined && kind !== 'fait_judiciaire') v(4, `source ${id} de type ${kind} : fait_judiciaire attendu`);
      }
    }

    for (const { candidate, position: p } of allPositions(corpus)) {
      for (const id of new Set([...p.sources, ...(p.quoteSource ? [p.quoteSource] : [])]))
        if (index.get(id)?.kind === 'fait_judiciaire') out.push(violation(CODE, 'position', positionId(candidate, p.question), `(5) source fait_judiciaire citée par une position politique : ${id}`));
    }
    return out;
  },
};
