// EXEM-QUESTION (011 FR-015, principe I) : questions d'Exemplarité rattachées à ce seul thème, avec un
// critère fermé et un principe ; bloc complet et équilibré quand le thème est actif. Longueur, double
// négation et relecture par une autre personne : FR-009 et FR-010, communes à toutes les questions.
// L'équilibre est mesuré sur les questions actives, ou sur les brouillons tant qu'aucune ne l'est.
import { EXEMPLARITY_THEME_ID, MIN_EXEMPLARITY_QUESTIONS } from '@/core/dataset';
import { allQuestions } from '../corpus';
import { violation, type Rule, type Violation } from './types';

const CODE = 'EXEM-QUESTION';
const pct = (n: number) => `${Math.round(n * 100)} %`;

export const EXEM_QUESTION: Rule = {
  code: CODE,
  run({ corpus, thresholds }) {
    const out: Violation[] = [];
    const { questions, themes } = corpus.exemplarity;
    const checklist = (corpus.governance?.neutralityChecklist ?? []).map((c) => c.id);
    for (const q of questions) {
      const v = (message: string) => out.push(violation(CODE, 'question', q.id, message));
      if (q.themes.length !== 1 || q.themes[0] !== EXEMPLARITY_THEME_ID) v(`thèmes ${q.themes.join(', ')} : [${EXEMPLARITY_THEME_ID}] seul attendu`);
      if (!q.criterion) v('critère (criterion) absent');
      else {
        if (q.criterion.categories.length === 0) v('critère sans catégorie');
        if (q.criterion.domains !== 'all' && q.criterion.domains.length === 0) v('critère sans domaine (« all » pour tous)');
      }
      if (!q.principle?.trim()) v('principe (principle) absent');
      if (q.status === 'active') {
        const unchecked = checklist.filter((k) => q.neutralityChecklist[k] !== true);
        if (unchecked.length > 0) v(`grille de neutralité incomplète : ${unchecked.join(', ')}`);
      }
    }
    for (const { question: q } of allQuestions(corpus))
      if (q.themes.includes(EXEMPLARITY_THEME_ID)) out.push(violation(CODE, 'question', q.id, `question politique rattachée au thème ${EXEMPLARITY_THEME_ID}, jamais pris en compte dans le score`));

    const active = questions.filter((q) => q.status === 'active');
    if (themes.some((t) => t.status === 'active') && active.length < MIN_EXEMPLARITY_QUESTIONS)
      out.push(violation(CODE, 'theme', EXEMPLARITY_THEME_ID, `${active.length} question(s) active(s), minimum ${MIN_EXEMPLARITY_QUESTIONS} pour un thème actif`));
    const measured = active.length > 0 ? active : questions.filter((q) => q.status === 'draft');
    if (measured.length > 0) {
      const plus = measured.filter((q) => q.polarity === '+').length;
      const share = Math.min(plus, measured.length - plus) / measured.length;
      if (share < thresholds.polarityMin - 1e-9)
        out.push(violation(CODE, 'theme', EXEMPLARITY_THEME_ID, `polarités déséquilibrées : ${plus} '+' / ${measured.length - plus} '-' (minimum ${pct(thresholds.polarityMin)} de chaque)`));
    }
    return out;
  },
};
