// VOTE-CAP (spec 014 FR-005, plan R5) : une position fondée sur des votes seuls vaut ±1 au plus.
// Erreurs :
// - position relue à ±2 dont toutes les sources sont des pages de scrutin, sans `voteCapException` ;
// - `voteCapException` sans objet (valeur ±1, 0 ou inconnue, ou une source autre qu'un scrutin) :
//   aucune exception ne survit à la correction de la position ;
// - exception décidée par l'auteur, ou par un autre que le relecteur d'une position relue.
// Le motif et la date restent internes (jamais publiés) ; ils entrent dans l'empreinte de relecture (FR-019).
// Une page de scrutin se reconnaît à son adresse : le type `declaration_vote` couvre aussi les comptes rendus de séance.
import { allPositions, positionId } from '../corpus';
import { sourceIndex } from '../positions';
import { violation, type Rule, type Violation } from './types';

/**
 * Pages de scrutin public : Assemblée nationale (dont `questions.`), Sénat, et résultats des votes
 * par appel nominal du Parlement européen (`PV-<législature>-<date>-RCV`).
 */
const SCRUTIN_URLS = [
  /^https:\/\/(?:www\.|questions\.)?assemblee-nationale\.fr\/dyn\/\d+\/scrutins\//i,
  /^https:\/\/(?:www\.)?senat\.fr\/scrutin-public\//i,
  /^https:\/\/(?:data|www)\.europarl\.europa\.eu\/.*\/PV-\d+-\d{4}-\d{2}-\d{2}-RCV_[a-z]{2}\.(?:xml|pdf|html|docx)$/i,
];

export function isScrutinUrl(url: string): boolean {
  return SCRUTIN_URLS.some((re) => re.test(url));
}

export const VOTE_CAP: Rule = {
  code: 'VOTE-CAP',
  run({ corpus }) {
    const out: Violation[] = [];
    const sources = sourceIndex(corpus);
    for (const { candidate, position: p } of allPositions(corpus)) {
      const id = positionId(candidate, p.question);
      const v = (message: string) => out.push(violation('VOTE-CAP', 'position', id, message));
      const votesOnly = p.sources.length > 0 && p.sources.every((s) => isScrutinUrl(sources.get(s)?.url ?? ''));
      const capped = votesOnly && (p.value === 2 || p.value === -2);
      const e = p.voteCapException;
      if (!e) {
        if (capped && p.status === 'reviewed') v(`valeur ${p.value} fondée sur des votes seuls : ±1 au plus, sauf seconde preuve personnelle de même sens ou exception motivée (voteCapException)`);
        continue;
      }
      if (!capped) v('voteCapException sans objet : la position n’est pas à ±2 sur des votes seuls ; retirer l’exception');
      if (e.by === p.author) v(`exception au plafond décidée par l’auteur de la position (${p.author})`);
      else if (p.status === 'reviewed' && e.by !== p.reviewer) v(`exception au plafond décidée par ${e.by}, relecteur ${p.reviewer ?? 'absent'} : elle revient au relecteur`);
    }
    return out;
  },
};
