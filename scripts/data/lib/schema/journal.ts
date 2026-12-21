// Journal des changements public, `data/corpus/journal.yaml` (spec 012, data-model § 5).
// Le schéma vérifie la forme ; la règle JOURNAL vérifie la correspondance avec les versions publiées.
import { z } from 'zod';
import { DaySchema } from './common';

export const JournalChangeSchema = z.strictObject({
  kind: z.enum(['candidat', 'position', 'question', 'methode', 'site']),
  text: z.string().trim().min(1),
  /** Numéros des tickets GitHub à l'origine du changement. */
  reports: z.array(z.number().int().min(1)).default([]),
});

export const JournalEntrySchema = z.strictObject({
  version: z.number().int().min(1),
  date: DaySchema,
  summary: z.string().trim().min(1),
  changes: z.array(JournalChangeSchema).min(1),
});

export type JournalEntry = z.infer<typeof JournalEntrySchema>;
