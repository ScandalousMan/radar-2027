// EXPL (spec 018, contracts/donnees-et-controle.md) : explications de `data/corpus/explications/`.
// Muette sans explication ni grille. Chaque message commence par l'identifiant de la question.
// Le contenu est contrôlé aussi sur un brouillon ; les relectures et la grille remplie ne sont
// exigées que d'une explication à publier. Sans cache des documents, les extraits sont signalés
// non vérifiés. Un avis affaibli ou un chiffre exact mais trompeur relève des relecteurs.
import { COMPARISON_COUNTRIES, convertUnit, countFigures, countWords, EXPLANATION_LIMITS, figureLimit, ILLUSTRATION_NAMES, sceneFigures, SKIP_REMINDER_WORDS } from '@/core/dataset';
import { WORDING_RULES } from '@/i18n/wording';
import { allQuestions, allSources } from '../corpus';
import { buildPublishedExplanations, EXPLANATIONS_FILE_NAME, isPublishable, parsePublishedExplanations, requiredRoles, sameExplanationsContent } from '../explanations';
import { compute, containsNumber } from '../numbers';
import type { Candidate, Corpus, ExplanationEntry, ExplanationFactEntry, ExplanationFile, FigureEntry, InfographicEntry } from '../schema';
import { findQuote, normalize } from '../text';
import { hostOf, matchesDomain } from './domains';
import { aggregatorOf } from './SRC-AGGREGATOR';
import { violation, warning, type Rule, type RuleContext, type SourceCache, type Violation } from './types';

const CODE = 'EXPL';

type Report = { error: (message: string) => void; warn: (message: string) => void };

/** Qualificatifs d'ampleur (FR-008) : à remplacer par le chiffre ou à retirer. */
const MAGNITUDE = /(?<!\p{L})(?:massi(?:f|fs|ve|ves|vement)|ambitieu(?:x|se|ses)|considérables?|considérablement|colossa(?:l|le|les|ux)|énormes?|énormément|drastiques?|drastiquement|spectaculaires?|dérisoires?|à peine|sans précédent)(?!\p{L})/iu;
const POLL = /(?<!\p{L})sondages?(?!\p{L})/iu;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bare = (text: string) => normalize(text).normalize('NFD').replace(/\p{Mn}/gu, '');
const wholeWord = (source: string, flags: string) => new RegExp(`(?<![\\p{L}\\p{N}])${source}(?![\\p{L}\\p{N}])`, flags);

type NameTest = { label: string; test: (text: string) => boolean };

/**
 * Noms à ne pas citer. Un nom de famille seul demande sa majuscule, et ne compte pas suivi d'un
 * autre nom propre (« Philippe Durand »). Un parti est reconnu sans son article, avec sa majuscule.
 */
export function forbiddenNames(candidates: readonly Candidate[]): NameTest[] {
  const names = candidates.flatMap((c): NameTest[] => {
    const full = wholeWord(escape(bare(c.name)), 'iu');
    const family = bare(c.name).split(' ').slice(1).join(' ').replace(/^(?:de|d') ?/, '');
    const alone = family ? wholeWord(`${escape(family)}(?! \\p{Lu})`, 'u') : null;
    return [{ label: c.name, test: (text) => full.test(text) || (alone?.test(text) ?? false) }];
  });
  const parties = [...new Set(candidates.map((c) => c.party))].flatMap((party): NameTest[] => {
    const name = bare(party ?? '').replace(/^(?:les|la|le) |^l'/i, '');
    if (name === '' || /^sans etiquette$/i.test(name)) return [];
    const pattern = wholeWord(escape(name), 'giu');
    return [{ label: party!, test: (text) => [...text.matchAll(pattern)].some((m) => m[0][0] === name[0]) }];
  });
  return [...names, ...parties];
}

/** Textes écrits pour l'explication, hors sources. */
function writtenTexts(e: ExplanationEntry): string[] {
  const facts = (list: readonly ExplanationFactEntry[] | undefined) => (list ?? []).flatMap((f) => [f.text, f.scope ?? '']);
  const i = e.infographic;
  const scenes = (i?.scenes ?? []).flatMap((s): string[] => {
    switch (s.form) {
      case 'flux':
        return [...s.origins.map((o) => o.label), s.arrival.label];
      case 'parcours':
        return s.lines.flatMap((l) => [l.label, l.effect]);
      case 'mecanisme':
        return s.steps.map((x) => x.text);
      case 'avant-apres':
        return [s.before, s.after, ...s.items.flatMap((x) => [x.label, x.before, x.after])];
      case 'quantites':
        return s.groups.map((g) => g.label);
      case 'evolution':
        return [...s.dates.map((d) => d.label), s.legalTarget?.label ?? ''];
    }
  });
  const infographic = i ? [i.title, i.scope, i.textEquivalent ?? '', i.openOptions?.question ?? '', ...(i.openOptions?.options ?? []).map((o) => o.label), ...scenes] : [];
  return [...facts(e.situation ? [e.situation] : []), ...infographic, e.disagree.text, ...facts(e.disagree.facts), e.agree.text, ...facts(e.agree.facts), e.open, ...facts(e.agreed), ...facts(e.debated)].filter((t) => t !== '');
}

function sceneObjects(i: InfographicEntry): string[] {
  const objects = i.scenes.flatMap((s): string[] => {
    switch (s.form) {
      case 'flux':
        return [...s.origins.map((o) => o.object), s.arrival.object];
      case 'parcours':
        return s.lines.map((l) => l.object);
      case 'mecanisme':
        return s.steps.map((x) => x.object);
      case 'avant-apres':
        return s.items.map((x) => x.object);
      case 'quantites':
        return [s.object];
      case 'evolution':
        return s.dates.map((d) => d.object);
    }
  });
  return [...objects, ...(i.openOptions?.options ?? []).map((o) => o.object)];
}

function checkQuestion({ file, entry: e }: ExplanationFile, corpus: Corpus, { error, warn }: Report): void {
  if (file !== e.question) error(`nom de fichier différent : ${file}.yaml`);
  if (corpus.exemplarity.questions.some((q) => q.id === e.question)) return error('question d’exemplarité, jamais expliquée');
  const question = allQuestions(corpus).find(({ question: q }) => q.id === e.question)?.question;
  if (!question) return error('question inconnue');
  if (question.text !== e.statement) error('énoncé différent de celui de la question');
  if (question.status === 'retired') warn('question retirée : l’explication ne s’affiche que sur les anciens liens');
}

function checkReviews(e: ExplanationEntry, corpus: Corpus, preview: boolean, { error }: Report): void {
  const known = new Set(corpus.contributors.map((c) => c.id));
  if (!known.has(e.author)) error(`auteur inconnu : ${e.author}`);
  const roles = new Set<string>();
  const reviewers = new Map<string, string>();
  for (const r of e.reviews) {
    if (!known.has(r.by)) error(`relecteur inconnu : ${r.by}`);
    if (r.by === e.author) error(`relue par son auteur (${r.by}, ${r.role})`);
    if (roles.has(r.role)) error(`relecture ${r.role} en double`);
    else if (reviewers.has(r.by)) error(`${r.by} tient deux rôles : ${reviewers.get(r.by)} et ${r.role}`);
    roles.add(r.role);
    reviewers.set(r.by, r.role);
  }
  const grid = corpus.explanationGrid ?? [];
  for (const id of Object.keys(e.checklist)) if (!grid.some((c) => c.id === id)) error(`critère inconnu : ${id}`);

  if (!isPublishable(e, preview)) return;
  for (const role of requiredRoles(e, preview)) {
    const review = e.reviews.find((r) => r.role === role);
    if (!review) error(`relecture manquante : ${role}`);
    else if (review.verdict !== 'acceptee') error(`relecture ${role} à corriger`);
  }
  if (grid.length === 0) error('grille des explications absente');
  for (const { id } of grid) if (e.checklist[id] !== true) error(`critère non validé : ${id}`);
}

function checkLengths(e: ExplanationEntry, { error }: Report): void {
  const { totalWords, opinionWords, opinionRatio } = EXPLANATION_LIMITS;
  const disagree = countWords(e.disagree.text);
  const agree = countWords(e.agree.text);
  for (const [label, n] of [['pas d’accord', disagree], ['d’accord', agree]] as const) {
    if (n === 0) error(`avis « ${label} » vide`);
    if (n > opinionWords) error(`avis « ${label} » de ${n} mots (au plus ${opinionWords})`);
  }
  if (Math.max(disagree, agree) > opinionRatio * Math.min(disagree, agree)) error(`avis déséquilibrés : ${disagree} et ${agree} mots (rapport de ${opinionRatio} au plus)`);
  const total = countWords(e.situation?.text ?? '') + disagree + agree + countWords(e.open) + (e.skipReminder ? SKIP_REMINDER_WORDS : 0);
  if (total > totalWords) error(`${total} mots en tout (au plus ${totalWords})`);
}

function checkWording(e: ExplanationEntry, names: readonly NameTest[], { error, warn }: Report): void {
  const written = writtenTexts(e);
  const visible = [...written, ...e.sources.flatMap((s) => [s.title, s.publisher])].map(bare);
  for (const { label, test } of names) if (visible.some(test)) error(`nom cité : ${label}`);
  if (visible.some((t) => POLL.test(t))) error('« sondage » est cité');
  for (const text of written) {
    const magnitude = MAGNITUDE.exec(text);
    if (magnitude) warn(`qualificatif d’ampleur : « ${magnitude[0]} »`);
    // Les règles limitées à une clé visent les textes d'interface.
    for (const rule of WORDING_RULES) if (!rule.keys && rule.pattern.test(text)) warn(`charte de rédaction : ${rule.advice} (« ${text} »)`);
  }
}

type Citation = { source?: string; excerpt?: string };

function checkSources(e: ExplanationEntry, ctx: RuleContext, knownHosts: ReadonlySet<string>, { error, warn }: Report): void {
  const { corpus, cache } = ctx;
  const aggregators = corpus.governance?.aggregatorDomains ?? [];
  const institutional = corpus.governance?.institutionalDomains;
  const index = new Map(e.sources.map((s) => [s.id, s]));
  const isInstitutional = (url: string) => {
    const host = hostOf(url);
    return host !== null && (institutional ?? []).some((d) => matchesDomain(host, d));
  };

  for (const s of e.sources) {
    const aggregator = aggregatorOf(s.url, aggregators);
    if (aggregator) error(`${s.id} relève de l’agrégateur ${aggregator}`);
    if (!s.publishedAt) error(`source sans date de publication : ${s.id}`);
    const host = hostOf(s.url);
    if (host === null) error(`adresse invalide : ${s.url}`);
    else if (s.kind === 'defenseurs' && !isInstitutional(s.url) && !knownHosts.has(bareHost(host))) warn(`nouveau nom de domaine pour un document de défenseurs : ${host}`);
  }

  const missingDocuments = new Set<string>();
  const cite = (where: string, c: Citation, options: { fact: boolean }) => {
    if (!c.source) return error(`${where} : aucune source`);
    const source = index.get(c.source);
    if (!source) return error(`${where} : source inconnue ${c.source}`);
    if (options.fact && institutional && !isInstitutional(source.url)) error(`${where} : ${c.source} n’est pas sur un domaine institutionnel déclaré`);
    if (!c.excerpt?.trim()) return error(`${where} : aucun extrait`);
    if (excerptFound(cache, source.hash, c.excerpt) === false) error(`${where} : extrait introuvable dans ${c.source}`);
    else if (cache && cache.read(source.hash) === null) missingDocuments.add(c.source);
  };

  const measured = (where: string, m: Citation & { value?: number; unit?: string }) => {
    if (m.value === undefined) return;
    if (!m.unit?.trim()) error(`${where} : valeur sans unité`);
    if (m.excerpt?.trim() && !containsNumber(m.excerpt, m.value)) error(`${where} : valeur ${m.value} absente de l’extrait`);
  };

  const checkFact = (where: string, f: ExplanationFactEntry) => {
    cite(where, f, { fact: true });
    measured(where, f);
    if (f.value !== undefined && !f.scope?.trim()) error(`${where} : valeur sans périmètre`);
    if (f.value !== undefined && f.year === undefined) error(`${where} : valeur sans année`);
  };

  const checkFigure = (where: string, f: FigureEntry) => {
    if (!('computed' in f)) {
      cite(where, f, { fact: true });
      measured(where, f);
      return;
    }
    if (!f.unit.trim()) error(`${where} : valeur sans unité`);
    f.computed.terms.forEach((t, i) => {
      cite(`${where}, terme ${i + 1}`, t, { fact: true });
      measured(`${where}, terme ${i + 1}`, t);
    });
    const expected = compute(f.computed.op, f.computed.terms.map((t) => t.value), f.computed.round);
    if (expected !== f.value) error(`${where} : calcul faux, ${f.value} écrit et ${expected ?? 'aucun résultat'} obtenu`);
  };

  if (e.situation) checkFact('situation', e.situation);
  e.infographic?.scenes.forEach((s, i) => sceneFigures<FigureEntry>(s).forEach((f, j) => checkFigure(`scène ${i + 1}, chiffre ${j + 1}`, f)));
  for (const [label, opinion] of [['pas d’accord', e.disagree], ['d’accord', e.agree]] as const) {
    const where = `avis « ${label} »`;
    for (const s of opinion.sources) cite(where, s, { fact: false });
    opinion.facts?.forEach((f, i) => checkFact(`${where}, fait ${i + 1}`, f));
    const cited = opinion.sources.flatMap((s) => (s.source ? (index.get(s.source) ?? []) : []));
    if (new Set(cited.map((s) => s.url)).size < 2) error(`${where} : moins de deux documents`);
    if (!cited.some((s) => s.kind === 'defenseurs')) error(`${where} : aucun document de défenseurs`);
  }
  e.agreed.forEach((f, i) => checkFact(`fait admis ${i + 1}`, f));
  e.debated.forEach((f, i) => checkFact(`fait débattu ${i + 1}`, f));

  if (!cache) warn('extraits non vérifiés, cache des documents absent');
  for (const id of missingDocuments) warn(`extraits non vérifiés, document ${id} absent du cache`);
}

/** `null` si le document n'est pas en cache. */
function excerptFound(cache: SourceCache | undefined, hash: string, excerpt: string): boolean | null {
  const text = cache?.read(hash) ?? null;
  return text === null ? null : findQuote(text, excerpt) !== null;
}

const bareHost = (host: string) => host.replace(/^www\./, '');

/** Domaines déjà employés : registre des sources, glossaire et explications relues. */
function hostsInUse(corpus: Corpus): Set<string> {
  const urls = [
    ...allSources(corpus).map(({ source }) => source.url),
    ...(corpus.glossary ?? []).flatMap((t) => t.sources.map((s) => s.url)),
    ...corpus.explanations.filter(({ entry }) => entry.status === 'reviewed').flatMap(({ entry }) => entry.sources.map((s) => s.url)),
  ];
  return new Set(urls.flatMap((url) => hostOf(url) ?? []).map(bareHost));
}

function checkInfographic(e: ExplanationEntry, { error }: Report): void {
  if (e.situation && e.infographic) error('`situation` et `infographic` présents ensemble');
  if (!e.situation && !e.infographic) error('ni `situation` ni `infographic`');
  const i = e.infographic;
  if (!i) return;
  if (!i.scope.trim()) error('infographie sans périmètre');
  if (!i.textEquivalent?.trim()) error('équivalent texte absent');
  const figures = countFigures(i);
  if (figures > figureLimit(i)) error(`${figures} chiffres dans l’infographie (au plus ${figureLimit(i)})`);
  for (const object of new Set(sceneObjects(i))) if (!(ILLUSTRATION_NAMES as readonly string[]).includes(object)) error(`objet absent de la bibliothèque : ${object}`);

  for (const s of i.scenes) {
    checkProportions(s, error);
    if (s.form === 'evolution') {
      const years = s.dates.map((d) => d.year);
      if (!i.period) error('évolution sans période justifiée');
      else if (i.period.from !== years[0]) error(`évolution qui commence en ${years[0]}, période justifiée depuis ${i.period.from}`);
      if (years.some((y, n) => n > 0 && y <= years[n - 1]!)) error('dates de l’évolution dans le désordre');
    }
    if (s.form === 'quantites' && s.groups.some((g) => g.country !== undefined)) checkCountries(s.groups.map((g) => g.country), i.missingCountries ?? [], error);
  }
}

/** Rubans, pages et objets sont dessinés à partir des valeurs : elles doivent se comparer entre elles. */
function checkProportions(s: InfographicEntry['scenes'][number], error: Report['error']): void {
  if (s.form === 'flux' && new Set(s.origins.map((o) => o.value.unit)).size > 1) error('flux : origines en unités différentes');
  if (s.form === 'parcours') {
    for (const { value, unit } of [...s.lines.map((l) => l.current), s.proposed]) {
      const placed = convertUnit(value, unit, s.scale.unit);
      if (placed === null) error(`parcours : ${value} ${unit} ne se place pas sur une échelle en ${s.scale.unit}`);
      else if (placed > s.scale.max) error(`parcours : ${value} ${unit} dépasse l’échelle (${s.scale.max} ${s.scale.unit})`);
    }
  }
  if (s.form === 'quantites') {
    const foreign = s.groups.find((g) => g.value.unit !== s.objectValue.unit);
    if (foreign) return error(`quantités : un objet vaut ${s.objectValue.value} ${s.objectValue.unit}, un groupe est en ${foreign.value.unit}`);
    const objects = Math.ceil(Math.max(...s.groups.map((g) => g.value.value)) / s.objectValue.value);
    if (objects > EXPLANATION_LIMITS.objects) error(`quantités : ${objects} objets à dessiner (au plus ${EXPLANATION_LIMITS.objects})`);
  }
}

function checkCountries(shown: readonly (string | undefined)[], missing: readonly string[], error: Report['error']): void {
  const common = COMPARISON_COUNTRIES as readonly string[];
  if (shown.includes(undefined)) error('comparaison de pays : un groupe n’a pas de pays');
  const named = [...shown.filter((c) => c !== undefined), ...missing];
  for (const c of new Set(named)) if (!common.includes(c)) error(`comparaison de pays : ${c} hors de la liste commune`);
  if (new Set(named).size !== named.length) error('comparaison de pays : un pays est nommé deux fois');
  const absent = common.filter((c) => !named.includes(c));
  if (absent.length > 0) error(`comparaison de pays : liste commune incomplète (${absent.join(', ')})`);
}

/** Vrai si plus de douze mois séparent `day` de `today`. */
const olderThanAYear = (day: string, today: string) => today > `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;

function checkAge(e: ExplanationEntry, today: string, { warn }: Report): void {
  const stale = olderThanAYear(e.checkedAt, today);
  if (stale) warn(`à revérifier : sources vérifiées le ${e.checkedAt}`);
  // Une année se termine le 31 décembre : ses données ont plus de douze mois à la fin de l'année suivante.
  const old = (year: number | undefined, latest: boolean) => year !== undefined && Number(today.slice(0, 4)) > year + 1 && (stale || !latest);
  const facts = [e.situation, ...(e.disagree.facts ?? []), ...(e.agree.facts ?? []), ...e.agreed, ...e.debated].filter((f) => f !== undefined);
  for (const f of facts) if (old(f.year, f.latestAvailable === true)) warn(`à revérifier : donnée de ${f.year} (« ${f.text} »)`);
  if (e.infographic) {
    // Dans une évolution, seule la dernière date doit être à jour.
    const current = e.infographic.scenes.flatMap((s) => (s.form === 'evolution' ? [s.dates.at(-1)!.value] : sceneFigures<FigureEntry>(s)));
    const latest = current.length > 0 && current.every((f) => ('computed' in f ? f.computed.terms.every((t) => t.latestAvailable) : f.latestAvailable));
    if (old(e.infographic.year, latest)) warn(`à revérifier : infographie de ${e.infographic.year}`);
  }
}

/** Contrôle de chaque explication, hors fichier publié. `preview` : la relecture extérieure peut manquer. */
export function checkExplanations(ctx: RuleContext, options: { preview?: boolean } = {}): Violation[] {
  const { corpus } = ctx;
  const out: Violation[] = [];
  if (corpus.explanations.length === 0) return out;
  const names = forbiddenNames(corpus.candidates);
  const hosts = hostsInUse(corpus);
  for (const file of corpus.explanations) {
    const e = file.entry;
    const report: Report = {
      error: (message) => void out.push(violation(CODE, 'explanation', e.question, `${e.question} : ${message}`)),
      warn: (message) => void out.push(warning(CODE, 'explanation', e.question, `${e.question} : ${message}`)),
    };
    checkQuestion(file, corpus, report);
    checkReviews(e, corpus, options.preview ?? false, report);
    checkLengths(e, report);
    checkWording(e, names, report);
    checkInfographic(e, report);
    checkSources(e, ctx, hosts, report);
    if (ctx.today) checkAge(e, ctx.today, report);
  }
  return out;
}

export const EXPL: Rule = {
  code: CODE,
  run(ctx) {
    const out = checkExplanations(ctx);
    const { corpus, publishedExplanations } = ctx;
    if (publishedExplanations === undefined) return out;
    const file = EXPLANATIONS_FILE_NAME;
    const published = parsePublishedExplanations(publishedExplanations);
    if (!published) out.push(violation(CODE, 'file', file, `${file} illisible ou invalide`));
    else if (!sameExplanationsContent(published, buildPublishedExplanations(corpus.explanations.map((f) => f.entry), corpus.explanationGrid ?? [], published.updatedAt)))
      out.push(violation(CODE, 'file', file, `${file} ne suit pas le corpus : relancer pnpm data:explanations`));
    return out;
  },
};
