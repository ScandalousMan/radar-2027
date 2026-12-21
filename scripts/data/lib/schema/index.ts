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

import type { Candidate } from './candidates';
import type { Contributor } from './contributors';
import type { CoreBankEntry } from './core-bank';
import type { GlossaryEntry } from './glossary';
import type { GovernanceFile } from './governance';
import type { JournalEntry } from './journal';
import type { Position } from './positions';
import type { Question } from './questions';
import type { Source } from './sources';
import type { Theme } from './themes';

/** Corpus chargé : fichiers simples et listes regroupées par fichier (nom sans extension). */
export type Corpus = {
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
  /** Termes de `glossaire.yaml` (spec 009) ; absent si le fichier n'existe pas (aucune vérification GLOSS). */
  glossary?: GlossaryEntry[];
  /** Entrées de `banque-coeur.yaml` (spec 010) ; absent si le fichier n'existe pas (aucune vérification CORE). */
  coreBank?: CoreBankEntry[];
  /** Entrées de `journal.yaml` (spec 012) ; absent si le fichier n'existe pas (aucune vérification JOURNAL). */
  journal?: JournalEntry[];
};
export * from './research';
