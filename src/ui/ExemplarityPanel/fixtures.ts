// Vues fictives de la rubrique Exemplarité (stories et tests) : aucune personne ni affaire réelle.
import type { CandidateExemplarityView, ExElementView } from '@/lib/results/types';

const source = (title: string, nature: 'decision' | 'communique_officiel' | 'presse') => ({ title, url: `https://exemple.fr/${title.toLowerCase().replaceAll(' ', '-')}`, date: '14/05/2026', nature });

const base = { announcement: null, support: null, sentence: null, date: '14/05/2026', verifiedAt: '12/01/2027' };

export const CONDAMNATION: ExElementView = {
  ...base,
  id: 'candidat-a-exe-001',
  category: 'condamnation_definitive',
  stage: 'condamnation_definitive',
  domain: 'probite',
  strength: 'forte',
  qualification: 'qualification fictive de la décision',
  court: 'Juridiction fictive',
  sentence: 'peine fictive',
  sources: [source('Décision fictive', 'decision')],
};

export const PROCEDURE: ExElementView = {
  ...base,
  id: 'candidat-a-exe-002',
  category: 'procedure_en_cours',
  stage: 'enquete_annoncee',
  domain: 'financement_politique',
  strength: 'faible',
  qualification: 'qualification fictive de l’enquête',
  court: 'Parquet fictif',
  announcement: { by: 'parquet', date: '14/05/2026' },
  sources: [source('Communiqué fictif', 'communique_officiel'), source('Article fictif', 'presse')],
};

export const SOUTIEN: ExElementView = {
  ...base,
  id: 'candidat-a-exe-003',
  category: 'soutien_condamne',
  stage: null,
  domain: 'probite',
  strength: 'faible',
  qualification: 'qualification fictive du soutien',
  court: 'Juridiction fictive',
  support: {
    quote: 'Citation fictive de soutien.',
    date: '02/09/2026',
    source: { title: 'Message fictif', url: 'https://exemple.fr/message-fictif', date: '02/09/2026' },
    supported: { name: 'Personne fictive', qualification: 'qualification fictive', court: 'Juridiction fictive', date: '04/03/2025' },
  },
  sources: [source('Décision visant une personne fictive', 'decision')],
};

export const REQUIREMENTS = [
  { principle: 'le premier principe fictif', intensity: 2 as const },
  { principle: 'le second principe fictif', intensity: 1 as const },
];

export const candidat = (letter: string, elements: readonly ExElementView[] = [], matches: CandidateExemplarityView['matches'] = []): CandidateExemplarityView => ({
  candidateId: `candidat-${letter.toLowerCase()}`,
  name: `Candidat ${letter}`,
  checkedAt: '12/01/2027',
  elements,
  matches,
});
