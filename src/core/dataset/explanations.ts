// Explications publiées hors versions : `public/data/explanations.json` (spec 018, data-model.md).
// Partagé par le site (modale, page Méthodologie) et les scripts (`data:explanations`, règle EXPL).
// Aucun lien avec la sélection, le score ou le codec (FR-004).
import { z } from 'zod';

const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const Text = z.string().min(1);

export const EXPLANATION_LIMITS = {
  /** Situation, deux avis, points ouverts et rappel ; ni l'infographie ni les sources. */
  totalWords: 80,
  opinionWords: 25,
  /** Le plus long des deux avis fait au plus ce nombre de fois le plus court. */
  opinionRatio: 1.4,
  /** Chiffres affichés dans l'ensemble des scènes ; une comparaison de pays en montre un par pays. */
  figures: 5,
  /** Groupes d'une scène `quantites`, hors comparaison de pays. */
  groups: 4,
  /** Objets dessinés pour un groupe : au-delà, plus personne ne les compte. */
  objects: 30,
} as const;

/** Mots de `ui.explanation.skip` : « Si votre réponse en dépend, vous pouvez passer la question. » */
export const SKIP_REMINDER_WORDS = 10;

/** Objets de la bibliothèque d'illustrations (blueprint-infographies.md). Chaque nom doit avoir son dessin. */
export const ILLUSTRATION_NAMES = [
  'centrale-nucleaire',
  'renouvelables',
  'centrale-gaz',
  'pylone',
  'ampoule',
  'ville',
  'commerce',
  'etat',
  'protection-sociale',
  'piece',
  'page-calendrier',
  'aide-handicap',
  'aide-revenu',
  'aide-vieillesse',
] as const;

/** Liste commune à toutes les comparaisons de pays (FR-012). */
export const COMPARISON_COUNTRIES = ['france', 'union-europeenne', 'allemagne', 'espagne', 'italie', 'belgique', 'pays-bas'] as const;

export const SOURCE_KINDS = ['officielle', 'institution', 'defenseurs', 'presse'] as const;

export const COMPUTE_OPS = ['part', 'reste', 'somme', 'difference'] as const;

export const PeriodSchema = z.strictObject({ from: z.int(), reason: z.enum(['debut-de-serie', 'fixee-par-la-loi']) });

const Page = z.string().min(1);

const SourcedValueSchema = z.strictObject({ value: z.number(), unit: Text, source: Id, page: Page.optional() });
const ComputedValueSchema = z.strictObject({
  value: z.number(),
  unit: Text,
  computed: z.strictObject({ op: z.enum(COMPUTE_OPS), terms: z.array(SourcedValueSchema).min(1), round: z.int().min(0).max(3) }),
});
export const FigureSchema = z.union([SourcedValueSchema, ComputedValueSchema]);

/**
 * Les six formes. Le corpus et le fichier publié ont la même structure : seules changent la
 * valeur (extraits en plus dans le corpus) et la sévérité sur les objets et les pays, que la règle
 * EXPL contrôle elle-même pour nommer la question.
 */
export function sceneSchema<V extends z.ZodType, O extends z.ZodType, C extends z.ZodType>(value: V, object: O, country: C) {
  const measured = z.strictObject({ object, label: Text, value });
  const plain = z.strictObject({ value: z.number().positive(), unit: Text });
  return z.discriminatedUnion('form', [
    z.strictObject({ form: z.literal('flux'), origins: z.array(measured).min(1).max(4), arrival: measured }),
    z.strictObject({
      form: z.literal('parcours'),
      lines: z.array(z.strictObject({ object, label: Text, current: value, effect: Text })).min(1).max(4),
      scale: z.strictObject({ max: z.number().positive(), unit: Text }),
      /** Durée écrite dans l'énoncé : elle n'a pas d'autre source. */
      proposed: plain,
    }),
    z.strictObject({ form: z.literal('mecanisme'), steps: z.array(z.strictObject({ object, text: Text, value: value.optional() })).min(2).max(4) }),
    z.strictObject({
      form: z.literal('avant-apres'),
      before: Text,
      after: Text,
      items: z
        .array(
          z
            .strictObject({ object, label: Text, state: z.enum(['inchange', 'change']), before: Text, after: Text })
            .refine((i) => (i.state === 'change') === (i.before !== i.after), { message: '`change` si et seulement si `before` et `after` diffèrent' }),
        )
        .min(1),
    }),
    z.strictObject({
      form: z.literal('quantites'),
      object,
      /** Ce que représente un objet dessiné (« une pièce représente environ 4 € »). */
      objectValue: plain,
      groups: z
        .array(z.strictObject({ label: Text, value, country: country.optional() }))
        .min(2)
        .max(COMPARISON_COUNTRIES.length)
        .refine((groups) => groups.length <= EXPLANATION_LIMITS.groups || groups.every((g) => g.country !== undefined), {
          message: `plus de ${EXPLANATION_LIMITS.groups} groupes hors comparaison de pays`,
        }),
    }),
    z.strictObject({
      form: z.literal('evolution'),
      dates: z.array(z.strictObject({ year: z.int(), object, label: Text, value })).min(2).max(3),
      legalTarget: z.strictObject({ year: z.int(), label: Text, value }).optional(),
    }),
  ]);
}

const IllustrationSchema = z.enum(ILLUSTRATION_NAMES);
const CountrySchema = z.enum(COMPARISON_COUNTRIES);

export const openOptionsSchema = <O extends z.ZodType>(object: O) => z.strictObject({ question: Text, options: z.array(z.strictObject({ object, label: Text })).min(2) });

export const InfographicSchema = z.strictObject({
  title: Text,
  scenes: z.array(sceneSchema(FigureSchema, IllustrationSchema, CountrySchema)).min(1).max(2),
  scope: Text,
  year: z.int(),
  period: PeriodSchema.optional(),
  openOptions: openOptionsSchema(IllustrationSchema).optional(),
  missingCountries: z.array(CountrySchema).optional(),
  textEquivalent: Text,
});

export const ExplanationFactSchema = z
  .strictObject({ text: Text, source: Id, page: Page.optional(), value: z.number().optional(), unit: Text.optional(), scope: Text.optional(), year: z.int().optional() })
  .refine((f) => f.value === undefined || (f.unit !== undefined && f.scope !== undefined && f.year !== undefined), { message: 'valeur sans unité, périmètre ou année' });

export const ExplanationOpinionSchema = z.strictObject({
  text: Text,
  sources: z.array(z.strictObject({ source: Id, page: Page.optional() })).min(2),
  facts: z.array(ExplanationFactSchema).optional(),
});

export const ExplanationSourceSchema = z.strictObject({
  id: Id,
  title: Text,
  publisher: Text,
  url: z.url(),
  /** Année, mois ou jour. */
  publishedAt: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  accessedAt: Day,
  kind: z.enum(SOURCE_KINDS),
});

export const PublishedExplanationSchema = z
  .strictObject({
    question: Id,
    checkedAt: Day,
    situation: ExplanationFactSchema.optional(),
    infographic: InfographicSchema.optional(),
    disagree: ExplanationOpinionSchema,
    agree: ExplanationOpinionSchema,
    open: Text,
    skipReminder: z.boolean(),
    agreed: z.array(ExplanationFactSchema),
    debated: z.array(ExplanationFactSchema),
    sources: z.array(ExplanationSourceSchema).min(1),
  })
  .superRefine((e, ctx) => {
    if ((e.situation === undefined) === (e.infographic === undefined)) ctx.addIssue({ code: 'custom', message: 'exactement un des deux : situation ou infographic' });
    const ids = new Set(e.sources.map((s) => s.id));
    if (ids.size !== e.sources.length) ctx.addIssue({ code: 'custom', path: ['sources'], message: 'identifiant de source en double' });
    for (const id of citedSources(e)) if (id === undefined || !ids.has(id)) ctx.addIssue({ code: 'custom', path: ['sources'], message: `source inconnue : ${id}` });
  });

export const ExplanationChecklistSchema = z.array(z.strictObject({ id: Id, text: Text }));

export const ExplanationsSchema = z
  .strictObject({ updatedAt: Day, checklist: ExplanationChecklistSchema, explanations: z.array(PublishedExplanationSchema) })
  .refine((f) => new Set(f.explanations.map((e) => e.question)).size === f.explanations.length, { message: 'question expliquée deux fois' });

export type IllustrationName = (typeof ILLUSTRATION_NAMES)[number];
export type ExplanationFigure = z.infer<typeof FigureSchema>;
export type PublishedInfographic = z.infer<typeof InfographicSchema>;
export type ExplanationFact = z.infer<typeof ExplanationFactSchema>;
export type ExplanationOpinion = z.infer<typeof ExplanationOpinionSchema>;
export type ExplanationSource = z.infer<typeof ExplanationSourceSchema>;
export type PublishedExplanation = z.infer<typeof PublishedExplanationSchema>;
export type Explanations = z.infer<typeof ExplanationsSchema>;

/** Mots d'un texte : suites sans espace qui contiennent une lettre ou un chiffre. « L'eau » en fait un. */
export function countWords(text: string): number {
  return text.split(/\s+/u).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

type SceneOf<V> =
  | { form: 'flux'; origins: { value: V }[]; arrival: { value: V } }
  | { form: 'parcours'; lines: { current: V }[] }
  | { form: 'mecanisme'; steps: { value?: V }[] }
  | { form: 'avant-apres' }
  | { form: 'quantites'; groups: { value: V }[] }
  | { form: 'evolution'; dates: { value: V }[]; legalTarget?: { value: V } };

/** Valeurs sourcées ou calculées d'une scène, dans l'ordre d'affichage. */
export function sceneFigures<V>(scene: SceneOf<V>): V[] {
  switch (scene.form) {
    case 'flux':
      return [...scene.origins.map((o) => o.value), scene.arrival.value];
    case 'parcours':
      return scene.lines.map((l) => l.current);
    case 'mecanisme':
      return scene.steps.flatMap((s) => (s.value === undefined ? [] : [s.value]));
    case 'avant-apres':
      return [];
    case 'quantites':
      return scene.groups.map((g) => g.value);
    case 'evolution':
      return [...scene.dates.map((d) => d.value), ...(scene.legalTarget ? [scene.legalTarget.value] : [])];
  }
}

/** Chiffres affichés : valeurs des scènes et durées proposées. Ni les termes d'un calcul ni l'échelle d'un objet. */
export function countFigures(infographic: { scenes: readonly SceneOf<unknown>[] }): number {
  return infographic.scenes.reduce((n, s) => n + sceneFigures(s).length + (s.form === 'parcours' ? 1 : 0), 0);
}

/** Chiffres permis : cinq, ou un par pays quand une comparaison de pays en montre davantage. */
export function figureLimit(infographic: { scenes: readonly { form: string; groups?: readonly { country?: unknown }[] }[] }): number {
  const countries = infographic.scenes.map((s) => s.groups?.filter((g) => g.country !== undefined).length ?? 0);
  return Math.max(EXPLANATION_LIMITS.figures, ...countries);
}

/** Durées en mois ; une année compte 365,25 jours. */
const MONTHS: Record<string, number> = { an: 12, année: 12, mois: 1, semaine: 84 / 365.25, jour: 12 / 365.25 };

/** `value` exprimée dans l'unité `to`, ou `null` si les deux unités n'ont pas de rapport connu. */
export function convertUnit(value: number, from: string, to: string): number | null {
  const months = (unit: string) => MONTHS[unit] ?? MONTHS[unit.replace(/s$/, '')];
  if (from === to) return value;
  const [a, b] = [months(from), months(to)];
  return a === undefined || b === undefined ? null : (value * a) / b;
}

type Cited = { source?: string };
type FigureLike = Cited & { computed?: { terms: Cited[] } };
type ExplanationLike = {
  situation?: Cited;
  infographic?: { scenes: readonly SceneOf<FigureLike>[] };
  disagree: { sources: Cited[]; facts?: Cited[] };
  agree: { sources: Cited[]; facts?: Cited[] };
  agreed: Cited[];
  debated: Cited[];
};

/** Sources citées par une explication, dans l'ordre ; `undefined` si une citation n'en a pas. */
export function citedSources(e: ExplanationLike): (string | undefined)[] {
  const figures = e.infographic?.scenes.flatMap((s) => sceneFigures(s)).flatMap((f) => (f.computed ? f.computed.terms : [f])) ?? [];
  const opinions = [e.disagree, e.agree].flatMap((o) => [...o.sources, ...(o.facts ?? [])]);
  return [...(e.situation ? [e.situation] : []), ...figures, ...opinions, ...e.agreed, ...e.debated].map((c) => c.source);
}

/** Documents cités par les chiffres d'une infographie, chacun une fois, avec ses pages dans l'ordre. */
export function citedInfographicSources(infographic: PublishedInfographic): { source: string; pages: string[] }[] {
  const out = new Map<string, string[]>();
  const terms = infographic.scenes.flatMap((s) => sceneFigures<ExplanationFigure>(s)).flatMap((f) => ('computed' in f ? f.computed.terms : [f]));
  for (const { source, page } of terms) {
    const pages = out.get(source) ?? [];
    out.set(source, page === undefined || pages.includes(page) ? pages : [...pages, page]);
  }
  return [...out].map(([source, pages]) => ({ source, pages }));
}
