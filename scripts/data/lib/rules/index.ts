// Liste ordonnée des règles (ordre du tableau de contracts/corpus-files.md).
import { AXIS_DIM } from './AXIS-DIM';
import { CORE } from './CORE';
import { EXEM_ACT } from './EXEM-ACT';
import { EXEM_QUESTION } from './EXEM-QUESTION';
import { EXEM_SCHEMA } from './EXEM-SCHEMA';
import { EXEM_STAGE } from './EXEM-STAGE';
import { EXPL } from './EXPL';
import { FR_003 } from './FR-003';
import { FR_004 } from './FR-004';
import { FR_005 } from './FR-005';
import { FR_008 } from './FR-008';
import { FR_009 } from './FR-009';
import { FR_010 } from './FR-010';
import { FR_011 } from './FR-011';
import { FR_012 } from './FR-012';
import { FR_013 } from './FR-013';
import { FR_014 } from './FR-014';
import { FR_015 } from './FR-015';
import { FR_016 } from './FR-016';
import { FR_017 } from './FR-017';
import { FR_018 } from './FR-018';
import { FR_019 } from './FR-019';
import { FR_020 } from './FR-020';
import { GLOSS } from './GLOSS';
import { ID_UNIQUE } from './ID-UNIQUE';
import { JOURNAL } from './JOURNAL';
import { PUB_BUDGET } from './PUB-BUDGET';
import { PUB_IMMUTABLE } from './PUB-IMMUTABLE';
import { RECH_EVIDENCE } from './RECH-EVIDENCE';
import { RECH_ID } from './RECH-ID';
import { RECH_JOURNAL } from './RECH-JOURNAL';
import { RECH_QUOTE } from './RECH-QUOTE';
import { RECH_REF } from './RECH-REF';
import { RECH_SIGNAL } from './RECH-SIGNAL';
import { RECH_STATUS } from './RECH-STATUS';
import { REF_EXISTS } from './REF-EXISTS';
import { SCALE } from './SCALE';
import { SRC_AGGREGATOR } from './SRC-AGGREGATOR';
import { SUBJECT } from './SUBJECT';
import { VOTE_CAP } from './VOTE-CAP';
import { VOTE_SRC } from './VOTE-SRC';
import type { Rule, RuleContext, Violation, Warning } from './types';

export const RULES: Rule[] = [
  ID_UNIQUE,
  REF_EXISTS,
  FR_003,
  FR_004,
  FR_005,
  FR_008,
  FR_009,
  FR_010,
  FR_011,
  FR_012,
  AXIS_DIM,
  SUBJECT,
  FR_013,
  FR_014,
  FR_015,
  FR_016,
  FR_017,
  FR_018,
  FR_019,
  FR_020,
  SCALE,
  // Votes parlementaires (spec 014) : plafond ±1 d'une position fondée sur des votes seuls.
  VOTE_CAP,
  VOTE_SRC,
  // Banque cœur (spec 010) : muette si data/corpus/banque-coeur.yaml est absent.
  CORE,
  // Corpus de preuves de la recherche (spec 008) : muettes si data/recherche/ est absent.
  RECH_ID,
  RECH_REF,
  RECH_EVIDENCE,
  RECH_QUOTE,
  RECH_JOURNAL,
  RECH_STATUS,
  RECH_SIGNAL,
  // Spec 009 : agrégateurs jamais cités comme source.
  SRC_AGGREGATOR,
  // Exemplarité (spec 011) : muettes sans thème, question ni élément d'Exemplarité (sauf le type de source des positions).
  EXEM_SCHEMA,
  EXEM_STAGE,
  EXEM_ACT,
  EXEM_QUESTION,
  // Glossaire (spec 009) : muette si data/corpus/glossaire.yaml est absent.
  GLOSS,
  // Explications (spec 018) : muette sans explication ni grille.
  EXPL,
  PUB_IMMUTABLE,
  PUB_BUDGET,
  // Journal des changements (spec 012) : muette si data/corpus/journal.yaml est absent.
  JOURNAL,
];

/** Règles portant sur les sources et les positions (relecture d'une position, data:review). */
export const POSITION_RULES: Rule[] = [FR_013, FR_014, FR_015, FR_016, FR_017, FR_018, FR_019, FR_020, SCALE, VOTE_CAP];

/** Règles portant sur les éléments d'Exemplarité et leurs sources (relecture d'un élément, data:review). */
export const ELEMENT_RULES: Rule[] = [ID_UNIQUE, REF_EXISTS, FR_013, FR_014, SRC_AGGREGATOR, EXEM_SCHEMA, EXEM_STAGE, EXEM_ACT];

/** Exécute toutes les règles et sépare violations (bloquantes) et avertissements. */
export function runRules(ctx: RuleContext, rules: Rule[] = RULES): { violations: Violation[]; warnings: Warning[] } {
  const violations: Violation[] = [];
  const warnings: Warning[] = [];
  for (const rule of rules) {
    for (const v of rule.run(ctx)) {
      if (v.severity === 'warning') warnings.push(v as Warning);
      else violations.push(v);
    }
  }
  return { violations, warnings };
}
