// Explications publiées (spec 018, R1) : construction de `public/data/explanations.json` à partir de
// `data/corpus/explications/` et de la grille. Partagé par `pnpm data:explanations` et la règle EXPL,
// qui vérifie que le fichier publié suit le corpus.
import { ExplanationsSchema, type ExplanationFact, type Explanations, type PublishedExplanation } from '@/core/dataset';
import type { ExplanationCriterion, ExplanationEntry, ExplanationFactEntry, ReviewRole } from './schema';

export const EXPLANATIONS_FILE_NAME = 'explanations.json';

/** Relectures faites dans le projet ; la relecture extérieure s'ajoute pour le pilote. */
export const INTERNAL_ROLES: readonly ReviewRole[] = ['neutralite', 'partisan', 'opposant'];

export function requiredRoles(entry: ExplanationEntry, preview = false): readonly ReviewRole[] {
  return entry.pilot && !preview ? [...INTERNAL_ROLES, 'exterieure'] : INTERNAL_ROLES;
}

const accepted = (entry: ExplanationEntry, role: ReviewRole) => entry.reviews.some((r) => r.role === role && r.verdict === 'acceptee');

/** Explications à publier : relues ; en prévisualisation, aussi celles dont les trois relectures internes sont acceptées. */
export function isPublishable(entry: ExplanationEntry, preview = false): boolean {
  return entry.status === 'reviewed' || (preview && INTERNAL_ROLES.every((role) => accepted(entry, role)));
}

/** Copie un objet du corpus sans les champs internes, à toute profondeur. */
function withoutPrivate(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutPrivate);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, v]) => v !== undefined && !['excerpt', 'latestAvailable', 'hash'].includes(key))
      .map(([key, v]) => [key, withoutPrivate(v)]),
  );
}

const fact = (f: ExplanationFactEntry) => withoutPrivate(f) as ExplanationFact;

/** Champs choisis un à un : un champ ajouté au corpus n'est jamais publié par accident. */
function publish(e: ExplanationEntry): PublishedExplanation {
  return {
    question: e.question,
    checkedAt: e.checkedAt,
    ...(e.situation ? { situation: fact(e.situation) } : {}),
    ...(e.infographic ? { infographic: withoutPrivate(e.infographic) as PublishedExplanation['infographic'] } : {}),
    disagree: withoutPrivate(e.disagree) as PublishedExplanation['disagree'],
    agree: withoutPrivate(e.agree) as PublishedExplanation['agree'],
    open: e.open,
    skipReminder: e.skipReminder,
    agreed: e.agreed.map(fact),
    debated: e.debated.map(fact),
    sources: e.sources.map((s) => withoutPrivate(s) as PublishedExplanation['sources'][number]),
  };
}

export function buildPublishedExplanations(
  entries: readonly ExplanationEntry[],
  grid: readonly ExplanationCriterion[],
  updatedAt: string,
  options: { preview?: boolean } = {},
): Explanations {
  return {
    updatedAt,
    checklist: grid.map(({ id, text }) => ({ id, text })),
    explanations: entries
      .filter((e) => isPublishable(e, options.preview))
      .map(publish)
      .sort((a, b) => (a.question < b.question ? -1 : 1)),
  };
}

/** JSON compact avec fin de ligne finale, comme les autres fichiers publiés. */
export function serializeExplanations(file: Explanations): string {
  return `${JSON.stringify(file)}\n`;
}

/** Contenu publié lisible et valide, `null` sinon. */
export function parsePublishedExplanations(text: string): Explanations | null {
  try {
    const parsed = ExplanationsSchema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Clés triées : l'ordre des champs d'un YAML ne compte pas. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_, v: unknown) =>
    v !== null && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
}

/** Deux fichiers identiques hors `updatedAt`. */
export function sameExplanationsContent(a: Explanations, b: Explanations): boolean {
  return canonical([a.checklist, a.explanations]) === canonical([b.checklist, b.explanations]);
}
