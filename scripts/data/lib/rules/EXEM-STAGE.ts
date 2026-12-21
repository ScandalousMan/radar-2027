// EXEM-STAGE (011 FR-010, FR-016, data-model § 7) : catégorie et stade de procédure cohérents.
// C'est cette cohérence qui garantit qu'une procédure en cours n'est jamais présentée comme une
// condamnation définitive, et inversement.
import { allElements } from '../exemplarity';
import { violation, type Rule, type Violation } from './types';

export const EXEM_STAGE: Rule = {
  code: 'EXEM-STAGE',
  run({ corpus }) {
    const out: Violation[] = [];
    for (const { element: e } of allElements(corpus)) {
      const v = (message: string) => out.push(violation('EXEM-STAGE', 'element', e.id, message));
      if (e.category === 'soutien_condamne') {
        if (e.stage) v(`soutien_condamne avec un stade de procédure (${e.stage})`);
        if (!e.support) v('soutien_condamne sans citation personnelle ni personne soutenue (support)');
        continue;
      }
      if (e.support) v(`support réservé à soutien_condamne (catégorie ${e.category})`);
      if (!e.stage) v('stade de procédure (stage) absent');
      else if (e.category === 'condamnation_definitive' && e.stage !== 'condamnation_definitive') v(`condamnation_definitive au stade ${e.stage}`);
      else if (e.category === 'procedure_en_cours' && e.stage === 'condamnation_definitive') v('procedure_en_cours au stade condamnation_definitive');
      if (e.category === 'condamnation_definitive' && e.outcome) v(`issue ${e.outcome} sur une condamnation définitive (amnistie ou réhabilitation : supprimer l'élément)`);
    }
    return out;
  },
};
