// EXEM-SCHEMA (011 FR-009, FR-012, data-model § 5 et § 7) : un seul thème Exemplarité, éléments rangés
// dans le fichier de leur candidat, relecture complète, par une autre personne, et à jour.
// La forme de chaque élément est vérifiée au chargement et signalée sous le même code.
import { EXEMPLARITY_THEME_ID } from '@/core/dataset';
import { allElements, elementHash } from '../exemplarity';
import { violation, type Rule, type Violation } from './types';

const CODE = 'EXEM-SCHEMA';

export const EXEM_SCHEMA: Rule = {
  code: CODE,
  run({ corpus }) {
    const out: Violation[] = [];
    const { themes } = corpus.exemplarity;
    if (themes.length > 1) out.push(violation(CODE, 'theme', themes[1]!.id, `${themes.length} thèmes kind: exemplarite (${themes.map((t) => t.id).join(', ')}), un seul admis`));
    for (const t of themes) if (t.id !== EXEMPLARITY_THEME_ID) out.push(violation(CODE, 'theme', t.id, `identifiant ${EXEMPLARITY_THEME_ID} attendu pour un thème kind: exemplarite`));

    const candidates = new Set(corpus.candidates.map((c) => c.id));
    for (const file of corpus.exemplarity.elements.keys()) if (!candidates.has(file)) out.push(violation(CODE, 'candidate', file, `exemplarite/${file}.yaml ne correspond à aucun candidat du registre`));

    for (const { file, element: e } of allElements(corpus)) {
      const v = (message: string) => out.push(violation(CODE, 'element', e.id, message));
      if (e.candidate !== file) v(`candidat ${e.candidate} dans exemplarite/${file}.yaml`);
      if (!new RegExp(`^${e.candidate}-exe-\\d{3}$`).test(e.id)) v(`identifiant ${e.candidate}-exe-NNN attendu`);
      if (e.status !== 'reviewed') continue;
      if (!e.reviewer || !e.reviewedAt || !e.reviewedHash) v('élément relu sans reviewer, reviewedAt ou reviewedHash : relire avec pnpm data:review');
      if (e.reviewer === e.author) v(`élément relu par son auteur (${e.author})`);
      if (e.reviewedHash && e.reviewedHash !== elementHash(e)) v('modifié depuis la relecture : repasser en draft');
    }
    return out;
  },
};
