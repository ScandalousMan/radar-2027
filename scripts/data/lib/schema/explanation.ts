// Explication d'une question, `data/corpus/explications/<question>.yaml`, et sa grille (spec 018).
// Le schéma vérifie la forme ; la règle EXPL vérifie le contenu et nomme la question. Les champs
// qu'elle contrôle (source, extrait, unité, objet, pays…) restent donc permissifs ici.
import { z } from 'zod';
import { COMPUTE_OPS, ExplanationChecklistSchema, openOptionsSchema, PeriodSchema, sceneSchema, SOURCE_KINDS } from '@/core/dataset';
import { DaySchema, IdSchema, Sha256Schema } from './common';

/** Une page (`8`) ou une suite de pages (`119-121`), lue comme un texte. */
const PageSchema = z.union([z.string().min(1), z.int().min(1)]).transform((p) => String(p));

const PublishedAtSchema = z
  .union([z.string(), z.int()])
  .transform((d) => String(d))
  .pipe(z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, { message: 'date YYYY, YYYY-MM ou YYYY-MM-DD attendue' }));

const citation = {
  source: z.string().optional(),
  page: PageSchema.optional(),
  /** Passage du document enregistré ; jamais publié. */
  excerpt: z.string().optional(),
};

/** La donnée annuelle suivante n'est pas encore parue : elle reste à jour tant que `checkedAt` est récent. */
const latestAvailable = z.boolean().optional();

export const ExplanationFactEntrySchema = z.strictObject({
  text: z.string().min(1),
  ...citation,
  value: z.number().optional(),
  unit: z.string().optional(),
  scope: z.string().optional(),
  year: z.int().optional(),
  latestAvailable,
});

export const SourcedFigureEntrySchema = z.strictObject({ value: z.number(), unit: z.string(), ...citation, latestAvailable });

export const FigureEntrySchema = z.union([
  z.strictObject({
    value: z.number(),
    unit: z.string(),
    computed: z.strictObject({ op: z.enum(COMPUTE_OPS), terms: z.array(SourcedFigureEntrySchema).min(1), round: z.int().min(0).max(3) }),
  }),
  SourcedFigureEntrySchema,
]);

export const InfographicEntrySchema = z.strictObject({
  title: z.string().min(1),
  scenes: z.array(sceneSchema(FigureEntrySchema, z.string(), z.string())).min(1).max(2),
  scope: z.string(),
  year: z.int(),
  period: PeriodSchema.optional(),
  openOptions: openOptionsSchema(z.string()).optional(),
  missingCountries: z.array(z.string()).optional(),
  textEquivalent: z.string().optional(),
});

export const ExplanationOpinionEntrySchema = z.strictObject({
  text: z.string(),
  sources: z.array(z.strictObject(citation)),
  facts: z.array(ExplanationFactEntrySchema).optional(),
});

export const REVIEW_ROLES = ['neutralite', 'partisan', 'opposant', 'exterieure'] as const;

export const ExplanationReviewSchema = z.strictObject({ role: z.enum(REVIEW_ROLES), by: IdSchema, at: DaySchema, verdict: z.enum(['acceptee', 'a-corriger']) });

export const ExplanationSourceEntrySchema = z.strictObject({
  id: IdSchema,
  title: z.string().min(1),
  publisher: z.string().min(1),
  url: z.url(),
  publishedAt: PublishedAtSchema.optional(),
  accessedAt: DaySchema,
  kind: z.enum(SOURCE_KINDS),
  /** Empreinte du texte enregistré par `pnpm data:source fetch … --explication`. */
  hash: Sha256Schema,
});

export const ExplanationEntrySchema = z.strictObject({
  question: IdSchema,
  statement: z.string(),
  pilot: z.boolean(),
  status: z.enum(['draft', 'reviewed']),
  author: IdSchema,
  checkedAt: DaySchema,
  sources: z.array(ExplanationSourceEntrySchema).refine((s) => new Set(s.map((x) => x.id)).size === s.length, { message: 'identifiant de source en double' }),
  situation: ExplanationFactEntrySchema.optional(),
  infographic: InfographicEntrySchema.optional(),
  disagree: ExplanationOpinionEntrySchema,
  agree: ExplanationOpinionEntrySchema,
  open: z.string().min(1),
  skipReminder: z.boolean(),
  agreed: z.array(ExplanationFactEntrySchema).default([]),
  debated: z.array(ExplanationFactEntrySchema).default([]),
  /** Remplie par la relecture de neutralité. */
  checklist: z.record(IdSchema, z.boolean()).default({}),
  reviews: z.array(ExplanationReviewSchema).default([]),
});

export const ExplanationGridSchema = ExplanationChecklistSchema;

export type ReviewRole = (typeof REVIEW_ROLES)[number];
export type ExplanationFactEntry = z.infer<typeof ExplanationFactEntrySchema>;
export type SourcedFigureEntry = z.infer<typeof SourcedFigureEntrySchema>;
export type FigureEntry = z.infer<typeof FigureEntrySchema>;
export type InfographicEntry = z.infer<typeof InfographicEntrySchema>;
export type ExplanationEntry = z.infer<typeof ExplanationEntrySchema>;
export type ExplanationSourceEntry = z.infer<typeof ExplanationSourceEntrySchema>;
export type ExplanationCriterion = z.infer<typeof ExplanationGridSchema>[number];
/** Explication et nom de son fichier, sans extension : la règle EXPL les compare. */
export type ExplanationFile = { file: string; entry: ExplanationEntry };
