export * from './common';
export * from './themes';
export * from './contributors';
export * from './candidates';
export * from './governance';
export * from './questions';
export * from './sources';
export * from './positions';
export * from './affirmations';
export * from './runs';
export * from './costs';
export * from './glossary';
export * from './core-bank';
export * from './journal';
export * from './perimetre';
export * from './exemplarity';
export * from './explanation';

import type { Candidate } from './candidates';
import type { Contributor } from './contributors';
import type { CoreBankEntry } from './core-bank';
import type { ExemplarityCorpus } from './exemplarity';
import type { ExplanationCriterion, ExplanationFile } from './explanation';
import type { GlossaryEntry } from './glossary';
import type { GovernanceFile } from './governance';
import type { JournalEntry } from './journal';
import type { PerimeterReview } from './perimetre';
import type { Position } from './positions';
import type { Question } from './questions';
import type { AssemblyGroup, Source } from './sources';
import type { Theme } from './themes';

/** Corpus chargé : fichiers simples et listes regroupées par fichier (nom sans extension). */
export type Corpus = {
  /** Thèmes politiques ; le thème Exemplarité est dans `exemplarity` (011 R6). */
  themes: Theme[];
  contributors: Contributor[];
  candidates: Candidate[];
  /** `null` si `governance.yaml` est absent ou invalide (violation SCHEMA). */
  governance: GovernanceFile | null;
  /** Fichier `questions/<theme>.yaml` → questions. */
  questions: Map<string, Question[]>;
  /** Fichier `sources/<nom>.yaml` → sources. */
  sources: Map<string, Source[]>;
  /** Fichier `positions/<candidat>.yaml` → positions. */
  positions: Map<string, Position[]>;
  /** Thème, questions et éléments d'Exemplarité (011), hors de tout calcul politique. */
  exemplarity: ExemplarityCorpus;
  /** Entrées de `revues-perimetre.yaml` (011) ; vide si le fichier n'existe pas. */
  perimeterReviews: PerimeterReview[];
  /** Termes de `glossaire.yaml` (spec 009) ; absent si le fichier n'existe pas (aucune vérification GLOSS). */
  glossary?: GlossaryEntry[];
  /** Entrées de `banque-coeur.yaml` (spec 010) ; absent si le fichier n'existe pas (aucune vérification CORE). */
  coreBank?: CoreBankEntry[];
  /** Entrées de `journal.yaml` (spec 012) ; absent si le fichier n'existe pas (aucune vérification JOURNAL). */
  journal?: JournalEntry[];
  /** Groupes de l'Assemblée de `groupes-parlementaires.yaml` (spec 014) ; absent si le fichier n'existe pas. */
  assemblyGroups?: AssemblyGroup[];
  /** Fichiers de `explications/` (spec 018) ; vide si le dossier n'existe pas. */
  explanations: ExplanationFile[];
  /** Critères de `explications-grille.yaml` (spec 018) ; absent si le fichier n'existe pas. */
  explanationGrid?: ExplanationCriterion[];
};
export * from './research';
