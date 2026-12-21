// Jeu publié minimal pour les tests (non importé par l'application).
import type { MainDataset, PublishedExemplarity } from './types';

export function minimalMainDataset(): MainDataset {
  return {
    version: 1,
    publishedAt: '2026-11-08',
    themes: [
      { id: 'economie', label: 'Économie', description: 'd', axis: { negative: 'moins', positive: 'plus' }, order: 0 },
      { id: 'sante', label: 'Santé', description: 'd', axis: { negative: 'moins', positive: 'plus' }, order: 1 },
    ],
    candidates: [
      { id: 'dupont', name: 'Jeanne Dupont', party: 'Parti A', status: 'declared', coverage: 0.5 },
      { id: 'martin', name: 'Paul Martin', party: 'Sans étiquette', status: 'declared', coverage: 0 },
    ],
    withdrawn: [],
    questions: [
      { id: 'economie-a', text: 'Énoncé A.', themes: ['economie'], polarity: '+', discriminant: 0 },
      { id: 'sante-b', text: 'Énoncé B.', themes: ['sante', 'economie'], polarity: '-', discriminant: 0 },
    ],
    positions: { dupont: [[-1, 'p'], null], martin: [null, null] },
    governance: {
      inclusionCriteria: [{ id: 'declaration-publique-personnelle', kind: 'inclusion', text: 'Déclaration.' }],
      neutralityChecklist: [{ id: 'single-claim', text: 'Une seule affirmation.' }],
      evidenceLevels: [{ id: 'programme', label: 'Programme', definition: 'Programme officiel.' }],
      reportIssueUrl: 'https://github.com/x/y/issues/new?title={title}',
    },
  };
}

/** Jeu minimal en règles 2 (007) : deux questions de même enjeu sur des thèmes différents, plus une troisième. */
export function minimalMainDatasetV2(): MainDataset {
  const base = minimalMainDataset();
  return {
    ...base,
    selectionRules: 2,
    questions: [
      { id: 'economie-a', text: 'Énoncé A.', themes: ['economie'], polarity: '+', discriminant: 1, subject: 'impot-revenu' },
      { id: 'sante-b', text: 'Énoncé B.', themes: ['sante', 'economie'], polarity: '-', discriminant: 0.5, subject: 'impot-revenu' },
      { id: 'sante-c', text: 'Énoncé C.', themes: ['sante'], polarity: '+', discriminant: 0.8, subject: 'hopital-moyens' },
    ],
    positions: { dupont: [[-1, 'p'], null, [1, 'l']], martin: [null, null, null] },
  };
}

/** Jeu minimal en règles 3 (009) : forme règles 2 plus `minQuestionCoverage` et `coverage` (cases non `null`). */
export function minimalMainDatasetV3(): MainDataset {
  const base = minimalMainDatasetV2();
  return {
    ...base,
    selectionRules: 3,
    minQuestionCoverage: 1,
    questions: base.questions.map((q, i) => ({ ...q, coverage: Object.values(base.positions).filter((row) => row[i] != null).length })),
  };
}

/** Bloc d'Exemplarité fictif (011) : aucune personne réelle, un candidat en procédure, un sans fait relevé. */
export function minimalExemplarity(): PublishedExemplarity {
  const question = (n: number, polarity: '+' | '-') => ({
    id: `exemplarite-q${n}`,
    text: `Énoncé d’exemplarité ${n}.`,
    principle: `le principe fictif ${n}`,
    polarity,
    criterion: { categories: ['procedure_en_cours' as const], domains: 'all' as const },
  });
  return {
    label: 'Exemplarité',
    description: 'Bloc fictif.',
    questions: [question(1, '+'), question(2, '-'), question(3, '+'), question(4, '-'), question(5, '+'), question(6, '-')],
    elements: {
      'candidat-a': [
        {
          id: 'candidat-a-exe-001',
          category: 'procedure_en_cours',
          stage: 'mise_en_examen',
          domain: 'probite',
          qualification: 'qualification fictive',
          court: 'Juridiction fictive',
          date: { date: '2026-05-14', precision: 'day' },
          sources: [{ source: 'communique-fictif', nature: 'communique_officiel' }],
          verifiedAt: '2027-01-12',
        },
      ],
      'candidat-b': [],
    },
    checkedAt: { 'candidat-a': '2027-01-12', 'candidat-b': '2027-01-12' },
    sources: { 'communique-fictif': { url: 'https://exemple.fr/communique-fictif', title: 'Communiqué fictif', publishedAt: { date: '2026-05-14', precision: 'day' }, accessedAt: '2027-01-12' } },
  };
}

/** Jeu minimal en règles 5 (011) : règles 4 avec deux candidats fictifs et le bloc d'Exemplarité. */
export function minimalMainDatasetV5(): MainDataset {
  const base = minimalMainDatasetV3();
  return {
    ...base,
    selectionRules: 5,
    candidates: [
      { id: 'candidat-a', name: 'Candidat A', party: 'Parti fictif', status: 'declared', coverage: 0.5 },
      { id: 'candidat-b', name: 'Candidat B', party: 'Parti fictif', status: 'declared', coverage: 0 },
    ],
    positions: { 'candidat-a': base.positions['dupont']!, 'candidat-b': base.positions['martin']! },
    exemplarity: minimalExemplarity(),
  };
}
