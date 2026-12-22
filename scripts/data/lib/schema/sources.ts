import { z } from 'zod';
import { DateWithPrecisionSchema, DaySchema, IdSchema, Sha256Schema, SourceKindSchema } from './common';

/** Identifiant officiel d'un groupe de l'Assemblée nationale (`PO…`). */
export const AssemblyGroupIdSchema = z.string().regex(/^PO[1-9]\d*$/, { message: 'identifiant de groupe PO… attendu' });

const Count = z.int().min(0);

/**
 * Vote nominatif d'un candidat sur une page de scrutin de l'Assemblée (014 US2) : objet exact,
 * sens, groupe d'alors et sa répartition. Rempli par `pnpm data:votes annotate` depuis l'archive
 * officielle ; numéro et législature viennent de l'URL, la date de `publishedAt` (règle VOTE-SRC).
 * La répartition du groupe est un contexte : elle n'entre dans aucun calcul (FR-008).
 */
export const SourceVoteSchema = z.strictObject({
  candidate: IdSchema,
  object: z.string().min(1),
  sense: z.enum(['pour', 'contre', 'abstention']),
  /** Le député a déclaré après coup avoir voulu voter autrement (mise au point). */
  corrected: z.literal(true).optional(),
  group: AssemblyGroupIdSchema,
  split: z.strictObject({ pour: Count, contre: Count, abstention: Count }),
});

/** Source ; unicité de l'URL (FR-013) et présence de l'empreinte (FR-014) sont des règles. */
export const SourceSchema = z.strictObject({
  id: IdSchema,
  url: z.url(),
  title: z.string().min(1),
  kind: SourceKindSchema,
  publishedAt: DateWithPrecisionSchema,
  accessedAt: DaySchema,
  candidates: z.array(IdSchema),
  contentHash: Sha256Schema.optional(),
  archiveUrl: z.url().optional(),
  unreachableSince: DaySchema.optional(),
  vote: SourceVoteSchema.optional(),
});

export type SourceVote = z.infer<typeof SourceVoteSchema>;
export type Source = z.infer<typeof SourceSchema>;

/** Groupe de l'Assemblée (`groupes-parlementaires.yaml`) : nom relevé sur une page officielle de scrutin. */
export const AssemblyGroupSchema = z.strictObject({
  id: AssemblyGroupIdSchema,
  legislature: z.int().min(1),
  name: z.string().min(1),
  /** Page de scrutin de la même législature où l'identifiant est relié à ce nom. */
  verifiedOn: z.url(),
});

export type AssemblyGroup = z.infer<typeof AssemblyGroupSchema>;
