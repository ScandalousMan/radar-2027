// Entrée de la banque cœur, `data/corpus/banque-coeur.yaml` (spec 010, plan § Data model).
// Le schéma vérifie la forme ; la règle CORE vérifie le contenu (question active, enjeux, thèmes, taille).
import { z } from 'zod';
import { DaySchema, IdSchema } from './common';

export const CoreBankEntrySchema = z.strictObject({
  question: IdSchema,
  addedAt: DaySchema,
  /** Sortie de la banque cœur : date et motif, tous deux présents ou tous deux absents (règle CORE). */
  removedAt: DaySchema.optional(),
  reason: z.string().min(1).optional(),
});

export type CoreBankEntry = z.infer<typeof CoreBankEntrySchema>;
