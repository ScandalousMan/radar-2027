// EXEM-FRESH, EXEM-JOURNAL, EXEM-LEGAL (011) : muets tant que la publication n'a pas de bloc d'Exemplarité.
import { EXEMPLARITY_THEME_ID } from '@/core/dataset';
import { lastExemplaritySearch, publishableBlock, publishableElements } from '../exemplarity';
import { lastArbitratedReview } from '../perimetre';
import { violation, type Violation } from '../rules/types';
import type { PublishCheck } from './checks';

const NO_REVIEW = 'aucune revue de périmètre arbitrée (data/corpus/revues-perimetre.yaml) : fraîcheur invérifiable';

/** FR-012 : chaque élément publié a été revérifié depuis la fin de la dernière revue arbitrée. */
export const EXEM_FRESH: PublishCheck = {
  code: 'EXEM-FRESH',
  run({ corpus }) {
    if (!publishableBlock(corpus)) return [];
    const review = lastArbitratedReview(corpus.perimeterReviews);
    const out: Violation[] = [];
    for (const c of corpus.candidates) {
      if (c.status !== 'declared') continue;
      for (const e of publishableElements(corpus, c.id)) {
        if (!review) out.push(violation('EXEM-FRESH', 'element', e.id, NO_REVIEW));
        else if (e.verifiedAt < review.period.to) out.push(violation('EXEM-FRESH', 'element', e.id, `vérifié le ${e.verifiedAt}, avant la fin de la dernière revue de périmètre (${review.period.to})`));
      }
    }
    return out;
  },
};

/** FR-013, SC-003 : même recherche documentée pour chaque déclaré, y compris sans résultat. */
export const EXEM_JOURNAL: PublishCheck = {
  code: 'EXEM-JOURNAL',
  run({ corpus, research }) {
    if (!publishableBlock(corpus)) return [];
    const review = lastArbitratedReview(corpus.perimeterReviews);
    if (!review) return [violation('EXEM-JOURNAL', 'file', 'revues-perimetre.yaml', NO_REVIEW)];
    const out: Violation[] = [];
    for (const c of corpus.candidates) {
      if (c.status !== 'declared') continue;
      const last = lastExemplaritySearch(research, c.id);
      if (last === null) out.push(violation('EXEM-JOURNAL', 'candidate', c.id, `aucun journal terminé de périmètre [${EXEMPLARITY_THEME_ID}] pour ce seul candidat`));
      else if (last < review.period.from) out.push(violation('EXEM-JOURNAL', 'candidate', c.id, `dernier journal d'Exemplarité du ${last}, antérieur à la dernière revue de périmètre (${review.period.from})`));
    }
    return out;
  },
};

/** R16 : aucun bloc publié sans relecture juridique consignée. */
export const EXEM_LEGAL: PublishCheck = {
  code: 'EXEM-LEGAL',
  run({ corpus, legalReviews }) {
    if (!publishableBlock(corpus) || (legalReviews?.length ?? 0) > 0) return [];
    return [violation('EXEM-LEGAL', 'file', 'relectures', 'relecture juridique absente : data/relectures/<AAAA-MM-JJ>-exemplarite-juridique.md attendu, non vide')];
  },
};
