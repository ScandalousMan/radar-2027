import type { PublishedVote } from '@/core/dataset';

/** Vote fictif pour les stories et les tests (aucun scrutin réel). */
export const VOTE_FIXTURE: PublishedVote = {
  legislature: 17,
  number: 1234,
  object: 'l’amendement n° 12 de Mme Exemple à l’article 3 du projet de loi fictif (première lecture).',
  sense: 'contre',
  group: { name: 'Groupe fictif', pour: 3, contre: 41, abstention: 1 },
};
