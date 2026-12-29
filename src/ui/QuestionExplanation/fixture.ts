// Données fictives des stories et des tests : une commune inventée, aucune valeur réelle.
import type { Explanations, PublishedExplanation } from '@/core/dataset';
import * as I from '../Infographic/fixture';

export const STATEMENT = 'La commune inventée doit réduire la part du nucléaire dans son électricité.';

export const WITH_INFOGRAPHIC: PublishedExplanation = {
  question: 'avec-infographie',
  checkedAt: '2026-12-20',
  infographic: I.OPTIONS,
  disagree: {
    text: 'Garder une électricité qui émet peu de gaz à effet de serre et qui ne dépend pas de la météo, selon ce texte fictif.',
    sources: [{ source: 'contribution-a', page: '3' }, { source: 'debat' }],
  },
  agree: {
    text: 'Réduire les déchets radioactifs et le risque d’accident, et donner plus de place à d’autres sources, selon ce texte fictif.',
    sources: [{ source: 'contribution-b' }, { source: 'debat', page: '12' }],
    facts: [{ text: 'La commune stocke 40 tonnes de déchets (chiffre fictif).', source: 'bilan', page: '10', value: 40, unit: 'tonnes', scope: 'Commune inventée', year: 2025 }],
  },
  open: 'La question ne dit pas ce qui remplacerait le nucléaire, ni en combien de temps.',
  skipReminder: true,
  agreed: [{ text: 'Les centrales fictives ont été construites entre 1980 et 1990.', source: 'bilan', page: '4' }],
  debated: [{ text: 'Le coût fictif d’une centrale neuve va de 8 à 12 millions d’euros.', source: 'debat' }],
  sources: [
    ...I.SOURCES,
    { id: 'contribution-a', title: 'Contribution A (document fictif)', publisher: 'Association fictive A', url: 'https://example.org/a', publishedAt: '2025-06-14', accessedAt: '2026-12-20', kind: 'defenseurs' },
    { id: 'contribution-b', title: 'Contribution B (document fictif)', publisher: 'Association fictive B', url: 'https://example.org/b', publishedAt: '2025', accessedAt: '2026-12-20', kind: 'defenseurs' },
    { id: 'debat', title: 'Débat public (document fictif)', publisher: 'Assemblée fictive', url: 'https://example.org/debat', publishedAt: '2026-03', accessedAt: '2026-12-20', kind: 'institution' },
  ],
};

export const WITH_SITUATION: PublishedExplanation = {
  ...WITH_INFOGRAPHIC,
  question: 'avec-situation',
  infographic: undefined,
  situation: { text: 'Aujourd’hui, 60 % de l’électricité de la commune inventée vient du nucléaire.', source: 'bilan', page: '8', value: 60, unit: '%', scope: 'Commune inventée', year: 2025 },
};

export const WITHOUT_REMINDER: PublishedExplanation = { ...WITH_SITUATION, question: 'sans-rappel', skipReminder: false };

export const FILE: Explanations = { updatedAt: '2026-12-28', checklist: [], explanations: [WITH_INFOGRAPHIC, WITH_SITUATION, WITHOUT_REMINDER] };
