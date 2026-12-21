// Exemplarité (011, data-model § 5 à § 7) : thème, questions et éléments de parcours, tenus à part
// du corpus politique. Listes fermées partagées avec le jeu publié (`src/core/dataset/types.ts`).
// Les schémas vérifient la forme ; les règles `EXEM-*` vérifient le contenu, et certains champs
// qu'elles contrôlent restent donc facultatifs ici.
import { z } from 'zod';
import { EX_CATEGORIES, EX_DOMAINS, EX_OUTCOMES, EX_SOURCE_NATURES, EX_STAGES } from '@/core/dataset';
import { DateWithPrecisionSchema, DaySchema, IdSchema, Sha256Schema } from './common';
import { QuestionSchema } from './questions';

/** Thème Exemplarité : pas d'axe politique, et un état `draft` tant que le bloc ne doit pas être publié. */
export const ExemplarityThemeSchema = z.strictObject({
  id: IdSchema,
  kind: z.literal('exemplarite'),
  label: z.string().min(1),
  description: z.string().max(300),
  order: z.int().min(0),
  status: z.enum(['draft', 'active', 'retired']),
});

export const ExCriterionSchema = z.strictObject({
  categories: z.array(z.enum(EX_CATEGORIES)),
  domains: z.union([z.literal('all'), z.array(z.enum(EX_DOMAINS))]),
});

/** Question d'Exemplarité : champs d'une question, sans enjeu ni dimension, avec critère et principe. */
export const ExemplarityQuestionSchema = QuestionSchema.omit({ subject: true, dimension: true }).extend({
  criterion: ExCriterionSchema.optional(),
  principle: z.string().optional(),
});

export const ExSourceRefSchema = z.strictObject({ source: IdSchema, nature: z.enum(EX_SOURCE_NATURES) });

export const ExElementSchema = z.strictObject({
  id: IdSchema,
  candidate: IdSchema,
  category: z.enum(EX_CATEGORIES),
  stage: z.enum(EX_STAGES).optional(),
  /** Présent ⇒ élément clos, jamais publié (FR-012). */
  outcome: z.enum(EX_OUTCOMES).optional(),
  domain: z.enum(EX_DOMAINS),
  /** Qualification exacte selon la décision ou l'acte, sans reformulation. */
  qualification: z.string().min(1),
  court: z.string().min(1),
  date: DateWithPrecisionSchema,
  sentence: z.string().min(1).optional(),
  officialAnnouncement: z.strictObject({ by: z.enum(['parquet', 'juridiction']), at: DaySchema, source: IdSchema, quote: z.string().min(1).optional() }).optional(),
  support: z
    .strictObject({
      quote: z.string().min(1),
      quoteSource: IdSchema,
      at: DaySchema,
      supported: z.strictObject({ name: z.string().min(1), qualification: z.string().min(1), court: z.string().min(1), date: DateWithPrecisionSchema, source: IdSchema }),
    })
    .optional(),
  sources: z.array(ExSourceRefSchema).default([]),
  status: z.enum(['draft', 'reviewed']),
  author: IdSchema,
  authoredAt: DaySchema,
  reviewer: IdSchema.optional(),
  reviewedAt: DaySchema.optional(),
  reviewedHash: Sha256Schema.optional(),
  verifiedAt: DaySchema,
  history: z.array(z.strictObject({ at: DaySchema, change: z.string().min(1), note: z.string().min(1) })).default([]),
});

export type ExemplarityTheme = z.infer<typeof ExemplarityThemeSchema>;
export type ExemplarityQuestion = z.infer<typeof ExemplarityQuestionSchema>;
export type ExElement = z.infer<typeof ExElementSchema>;

/**
 * Partie Exemplarité du corpus. Séparée de `themes` et `questions` dès le chargement (R6) : aucun
 * calcul politique (quotas, banque active, couverture, cœur, statistiques) ne peut la lire par mégarde.
 */
export type ExemplarityCorpus = {
  /** Thèmes `kind: exemplarite` de `themes.yaml` ; au plus un (EXEM-SCHEMA). */
  themes: ExemplarityTheme[];
  /** `questions/exemplarite.yaml`, dans l'ordre du fichier (ordre de présentation du bloc). */
  questions: ExemplarityQuestion[];
  /** Fichier `exemplarite/<candidat>.yaml` (nom sans extension) → éléments. */
  elements: Map<string, ExElement[]>;
};
