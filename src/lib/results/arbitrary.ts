// Résultats complets tirés au hasard sur la banque fictive (015, SC-001) : tests seulement.
import fc from 'fast-check';
import type { Answer, ResultState } from '@/core';
import { selectionSize, selectQuestions } from '@/core';
import { readyFrom, syntheticQuestionnaireBank } from './fixtures';
import type { ReadyData } from './types';

export function readyArbitrary(): fc.Arbitrary<ReadyData> {
  const { bank } = syntheticQuestionnaireBank();
  const ids = bank.themes.map((t) => t.id);
  // Les sélections, coûteuses, sont partagées ; les réponses changent à chaque tirage.
  const selections = [3, 4, 5].map((n) => {
    const priorities = ids.filter((_, i) => i % 3 === 0).slice(0, n);
    return { priorities, selection: selectQuestions(bank, 'full', priorities) };
  });
  return fc.constantFrom(...selections).chain(({ priorities, selection }) => {
    const size = selectionSize(selection);
    return fc.array(fc.constantFrom<Answer>(-2, -1, 0, 1, 2, 'skipped'), { minLength: size, maxLength: size }).map((answers) => {
      const state: ResultState = { bankVersion: bank.version, mode: 'full', priorities, answers };
      return readyFrom(bank, selection, state);
    });
  });
}
