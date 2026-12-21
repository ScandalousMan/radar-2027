import { z } from 'zod';
import { DaySchema, IdSchema } from './common';

/**
 * Revue de périmètre (011 FR-002, data-model § 2). Le schéma vérifie la forme ; la continuité des
 * périodes, la complétude de l'arbitrage et les renvois relèvent de la règle `PERIM`.
 */
export const PerimeterDecisionSchema = z.strictObject({
  by: IdSchema,
  at: DaySchema,
  outcome: z.enum(['accepted', 'rejected', 'deferred']),
  note: z.string().min(1),
});

export const PerimeterItemSchema = z.strictObject({
  person: IdSchema,
  kind: z.enum(['declaration', 'withdrawal', 'uncertain']),
  at: DaySchema,
  source: IdSchema,
  decision: PerimeterDecisionSchema.optional(),
});

export const PerimeterProgrammeSchema = z.strictObject({
  candidate: IdSchema,
  result: z.enum(['unchanged', 'detected', 'updated', 'withdrawn']),
  source: IdSchema.optional(),
  checkedAt: DaySchema,
});

export const PerimeterReviewSchema = z
  .strictObject({
    id: DaySchema,
    period: z.strictObject({ from: DaySchema, to: DaySchema }).refine((p) => p.from <= p.to, { message: 'période dont la fin précède le début' }),
    author: IdSchema,
    journal: IdSchema,
    items: z.array(PerimeterItemSchema),
    programmes: z.array(PerimeterProgrammeSchema),
    arbitratedAt: DaySchema.optional(),
    arbitratedBy: IdSchema.optional(),
  })
  .refine((r) => (r.arbitratedAt === undefined) === (r.arbitratedBy === undefined), { message: 'arbitratedAt et arbitratedBy vont ensemble' });

/** Fichier `data/corpus/revues-perimetre.yaml`. */
export const PerimeterReviewsFileSchema = z.array(PerimeterReviewSchema);

export type PerimeterReview = z.infer<typeof PerimeterReviewSchema>;
export type PerimeterItem = z.infer<typeof PerimeterItemSchema>;
