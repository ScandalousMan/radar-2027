// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { SKIP_REMINDER_WORDS } from '@/core/dataset';
import { openCache } from '../cache';
import { buildPublishedExplanations, serializeExplanations } from '../explanations';
import { ExplanationEntrySchema, type ExplanationEntry, type FigureEntry, type InfographicEntry } from '../schema';
import { EXPL, forbiddenNames } from './EXPL';
import { explanationContext, minimalContext, questionsOf, validExplanation } from './testing';
import type { RuleContext } from './types';

const messages = (ctx: RuleContext, severity: 'error' | 'warning') => EXPL.run(ctx).filter((v) => v.severity === severity).map((v) => v.message);
const errors = (ctx: RuleContext) => messages(ctx, 'error');
const warnings = (ctx: RuleContext) => messages(ctx, 'warning');
const entryOf = (ctx: RuleContext) => ctx.corpus.explanations[0]!.entry;

/** Contexte dont l'explication est modifiée sur place. */
function changed(mutate: (e: ExplanationEntry, ctx: RuleContext) => void): RuleContext {
  const ctx = explanationContext();
  mutate(entryOf(ctx), ctx);
  return ctx;
}

/** Une seule erreur attendue, qui nomme la question. */
function expectOnly(ctx: RuleContext, message: RegExp) {
  const found = errors(ctx);
  expect(found).toHaveLength(1);
  expect(found[0]).toMatch(message);
  expect(found[0]!.startsWith(`${entryOf(ctx).question} : `)).toBe(true);
}

const words = (n: number) => Array.from({ length: n }, () => 'mot').join(' ');
const share = (value = 68, excerpt = 'soit 68 %'): FigureEntry => ({ value, unit: '%', source: 'bilan', page: '8', excerpt });
const flux = (more: Partial<InfographicEntry> = {}, value: FigureEntry = share()): InfographicEntry => ({
  title: 'D’où vient l’électricité',
  scenes: [{ form: 'flux', origins: [{ object: 'centrale-nucleaire', label: 'nucléaire', value }], arrival: { object: 'ville', label: 'produits', value: { value: 547.5, unit: 'TWh', source: 'bilan', excerpt: 'atteint 547,5 TWh en 2025' } } }],
  scope: 'France',
  year: 2025,
  textEquivalent: 'Le nucléaire produit 68 % de l’électricité.',
  ...more,
});
const draw = (e: ExplanationEntry, infographic: InfographicEntry) => {
  delete e.situation;
  e.infographic = infographic;
};
const evolution = (more: Partial<InfographicEntry> = {}): InfographicEntry =>
  flux({
    scenes: [{ form: 'evolution', dates: [{ year: 1990, object: 'ville', label: 'Début', value: share(27, 'font 27 %') }, { year: 2025, object: 'ville', label: 'Fin', value: share() }] }],
    ...more,
  });

describe('EXPL : forme et relectures', () => {
  it('explication conforme : aucune erreur', () => expect(errors(explanationContext())).toEqual([]));
  it('muette sans explication ni grille', () => expect(EXPL.run(minimalContext())).toEqual([]));

  it.each<[string, (e: ExplanationEntry, ctx: RuleContext) => void, RegExp]>([
    ['nom de fichier différent', (_, ctx) => void (ctx.corpus.explanations[0]!.file = 'autre'), /nom de fichier différent/],
    ['question inconnue', (e, ctx) => void (ctx.corpus.explanations[0]!.file = e.question = 'question-absente'), /question inconnue/],
    ['énoncé différent', (e) => void (e.statement = 'Un autre énoncé.'), /énoncé différent/],
    ['relecture manquante', (e) => void (e.reviews = e.reviews.filter((r) => r.role !== 'partisan')), /relecture manquante : partisan/],
    ['relecture extérieure manquante sur le pilote', (e) => void e.reviews.pop(), /relecture manquante : exterieure/],
    ['relecture à corriger', (e) => void (e.reviews[2]!.verdict = 'a-corriger'), /relecture opposant à corriger/],
    ['relecteur inconnu', (e) => void (e.reviews[1]!.by = 'personne'), /relecteur inconnu : personne/],
    ['relue par son auteur', (e) => void (e.reviews[0]!.by = 'claude'), /relue par son auteur/],
    ['un relecteur pour deux rôles', (e) => void (e.reviews[2]!.by = 'relecture-partisan'), /tient deux rôles/],
    ['auteur inconnu', (e) => void (e.author = 'personne'), /auteur inconnu/],
    ['critère non validé', (e) => void (e.checklist['goal-not-fact'] = false), /critère non validé : goal-not-fact/],
    ['critère absent', (e) => void delete e.checklist['goal-not-fact'], /critère non validé : goal-not-fact/],
    ['critère inconnu', (e) => void (e.checklist['autre'] = true), /critère inconnu : autre/],
    ['ni situation ni infographie', (e) => void delete e.situation, /ni `situation` ni `infographic`/],
    ['situation et infographie', (e) => void (e.infographic = flux()), /présents ensemble/],
    ['avis de plus de 25 mots', (e) => ((e.agree.text = words(26)), void (e.disagree.text = words(25))), /de 26 mots/],
    ['avis déséquilibrés', (e) => ((e.agree.text = words(15)), void (e.disagree.text = words(10))), /déséquilibrés : 10 et 15/],
    ['plus de 80 mots', (e) => void (e.open = words(80)), /mots en tout/],
    ['nom d’un candidat', (e) => void (e.open = 'Jeanne DUPONT ne le dit pas.'), /nom cité : Jeanne Dupont/],
    ['nom de famille seul', (e) => void (e.open = 'La proposition de Dupont est ouverte.'), /nom cité : Jeanne Dupont/],
    ['nom d’un parti', (e) => void (e.open = 'Le texte du Parti A est ouvert.'), /nom cité : Parti A/],
    ['nom d’un candidat dans le titre d’une source', (e) => void (e.sources[0]!.title = 'Discours de Paul Martin'), /nom cité : Paul Martin/],
    ['sondage', (e) => void (e.open = 'Un sondage le montre.'), /sondage/],
  ])('erreur : %s', (_, mutate, message) => expectOnly(changed(mutate), message));

  it('question d’exemplarité refusée', () => {
    const ctx = explanationContext();
    ctx.corpus.exemplarity.questions.push({ id: 'economie-q01' } as never);
    expectOnly(ctx, /exemplarité/);
  });

  it('hors pilote, la relecture extérieure n’est pas demandée', () => {
    expect(errors(changed((e) => ((e.pilot = false), void e.reviews.pop())))).toEqual([]);
  });

  it('un brouillon n’exige ni relecture ni grille, mais son contenu est contrôlé', () => {
    expect(errors(changed((e) => ((e.status = 'draft'), (e.reviews = []), void (e.checklist = {}))))).toEqual([]);
    expectOnly(changed((e) => ((e.status = 'draft'), (e.reviews = []), void (e.statement = 'Autre.'))), /énoncé différent/);
  });

  it('le rapport de 1,4 et les 80 mots sont permis, rappel de passer compris', () => {
    expect(errors(changed((e) => ((e.agree.text = words(14)), void (e.disagree.text = words(10)))))).toEqual([]);
    const at = (n: number) =>
      changed((e) => {
        e.situation!.text = words(10);
        e.agree.text = e.disagree.text = words(20);
        e.open = words(n - 50 - SKIP_REMINDER_WORDS);
      });
    expect(errors(at(80))).toEqual([]);
    expectOnly(at(81), /81 mots en tout/);
  });

  it('un nom commun ou le prénom d’une autre personne n’est pas un candidat', () => {
    const [philippe, renaissance] = [
      { name: 'Édouard Philippe', party: 'Horizons' },
      { name: 'Gabriel Attal', party: 'Renaissance' },
    ];
    const names = forbiddenNames([philippe, renaissance] as never);
    const cited = (text: string) => names.filter((n) => n.test(text)).map((n) => n.label);
    expect(cited('Rapport de Philippe Durand sur de nouveaux horizons et la renaissance des villes')).toEqual([]);
    expect(cited('Le plan de Philippe, puis celui de Horizons')).toEqual(['Édouard Philippe', 'Horizons']);
  });

  it('un parti est reconnu sans son article, pas une locution courante', () => {
    const names = forbiddenNames([{ name: 'A B', party: 'La France insoumise' }, { name: 'C D', party: 'Place publique' }, { name: 'E F', party: 'Sans étiquette' }] as never);
    const cited = (text: string) => names.filter((n) => n.test(text)).map((n) => n.label);
    expect(cited('un texte de la France Insoumise')).toEqual(['La France insoumise']);
    expect(cited('sur la place publique, un élu sans étiquette')).toEqual([]);
  });

  it.each<[string, (e: ExplanationEntry, ctx: RuleContext) => void, RegExp]>([
    ['vérifiée il y a plus de douze mois', (e) => void (e.checkedAt = '2025-12-27'), /à revérifier : sources vérifiées/],
    ['donnée de plus de douze mois', (e) => void (e.situation!.year = 2024), /à revérifier : donnée de 2024/],
    ['infographie de plus de douze mois', (e) => draw(e, flux({ year: 2024 })), /à revérifier : infographie de 2024/],
    ['qualificatif d’ampleur', (e) => void (e.open = 'Un effort massif reste ouvert.'), /ampleur : « massif »/],
    ['mot écarté par la charte', (e) => void (e.open = 'Cet enjeu reste ouvert.'), /charte de rédaction/],
    ['question retirée', (_, ctx) => void (questionsOf(ctx, 'economie')[0]!.status = 'retired'), /question retirée/],
  ])('avertissement : %s', (_, mutate, message) => {
    const ctx = changed(mutate);
    expect(errors(ctx)).toEqual([]);
    expect(warnings(ctx)).toEqual([expect.stringMatching(message)]);
  });

  it('une donnée annuelle encore à jour n’avertit pas, sauf si sa vérification a vieilli', () => {
    const latest = (checkedAt: string) => changed((e) => ((e.situation!.year = 2024), (e.situation!.latestAvailable = true), void (e.checkedAt = checkedAt)));
    expect(warnings(latest('2026-12-28'))).toEqual([]);
    expect(warnings(latest('2025-06-01'))).toHaveLength(2);
  });
});

describe('EXPL : sources et chiffres', () => {
  it.each<[string, (e: ExplanationEntry, ctx: RuleContext) => void, RegExp]>([
    ['fait sans source', (e) => void delete e.situation!.source, /situation : aucune source/],
    ['source inconnue', (e) => void (e.situation!.source = 'absente'), /source inconnue absente/],
    ['source sans date', (e) => void delete e.sources[0]!.publishedAt, /sans date de publication : bilan/],
    ['fait hors des domaines institutionnels', (e) => void (e.debated = [{ text: 'Un fait.', source: 'partisans', excerpt: 'changer la règle' }]), /fait débattu 1 : partisans n’est pas sur un domaine/],
    ['agrégateur', (e, ctx) => ((ctx.corpus.governance!.aggregatorDomains = ['wikipedia.org']), void (e.sources[3]!.url = 'https://fr.wikipedia.org/x')), /agrégateur wikipedia\.org/],
    ['un seul document par avis', (e) => void e.agree.sources.pop(), /avis « d’accord » : moins de deux documents/],
    ['deux fois le même document', (e) => void (e.agree.sources[1] = e.agree.sources[0]!), /moins de deux documents/],
    ['aucun document de défenseurs', (e) => void (e.sources[2]!.kind = 'presse'), /avis « d’accord » : aucun document de défenseurs/],
    ['valeur sans unité', (e) => void delete e.situation!.unit, /valeur sans unité/],
    ['valeur sans périmètre', (e) => void delete e.situation!.scope, /valeur sans périmètre/],
    ['valeur sans année', (e) => void delete e.situation!.year, /valeur sans année/],
    ['extrait absent', (e) => void delete e.situation!.excerpt, /aucun extrait/],
    ['extrait introuvable', (e) => void (e.situation!.excerpt = 'près de 68 %'), /extrait introuvable dans bilan/],
    ['extrait d’avis introuvable', (e) => void (e.agree.sources[0]!.excerpt = 'phrase inventée'), /avis « d’accord » : extrait introuvable/],
    ['valeur absente de l’extrait', (e) => void (e.situation!.value = 69), /valeur 69 absente de l’extrait/],
    ['objet inconnu', (e) => draw(e, flux({ openOptions: { question: 'Et ensuite ?', options: [{ object: 'drapeau', label: 'A' }, { object: 'ampoule', label: 'B' }] } })), /objet absent de la bibliothèque : drapeau/],
    ['équivalent texte absent', (e) => draw(e, flux({ textEquivalent: undefined })), /équivalent texte absent/],
    ['valeur d’infographie sans unité', (e) => draw(e, flux({}, { ...share(), unit: '' })), /scène 1, chiffre 1 : valeur sans unité/],
    ['évolution sans période', (e) => draw(e, evolution()), /évolution sans période justifiée/],
    ['période qui ne commence pas à la première date', (e) => draw(e, evolution({ period: { from: 1980, reason: 'debut-de-serie' } })), /commence en 1990, période justifiée depuis 1980/],
    [
      'calcul faux',
      (e) => draw(e, flux({}, { value: 70, unit: '%', computed: { op: 'part', round: 0, terms: [{ value: 373, unit: 'TWh', source: 'bilan', excerpt: '373 TWh nucléaires' }, { value: 547.5, unit: 'TWh', source: 'bilan', excerpt: 'atteint 547,5 TWh' }] } })),
      /calcul faux, 70 écrit et 68 obtenu/,
    ],
  ])('erreur : %s', (_, mutate, message) => expectOnly(changed(mutate), message));

  it('plus de cinq chiffres', () => {
    const scene = flux().scenes[0]!;
    expectOnly(changed((e) => draw(e, flux({ scenes: [{ ...scene, form: 'flux', origins: [1, 2, 3].map(() => ({ object: 'ville', label: 'x', value: share() })) } as typeof scene, scene] }))), /6 chiffres/);
  });

  describe('proportions', () => {
    const terms = { source: 'bilan', page: '8', excerpt: 'soit 68 %' };
    const parcours = (unit: string, max = 100): InfographicEntry =>
      flux({ scenes: [{ form: 'parcours', lines: [{ object: 'ville', label: 'x', current: { value: 68, unit, ...terms }, effect: 'y' }], scale: { max, unit: 'ans' }, proposed: { value: 5, unit: 'ans' } }] });
    const pieces = (unit: string, value: number): InfographicEntry =>
      flux({ scenes: [{ form: 'quantites', object: 'piece', objectValue: { value, unit }, groups: [{ label: 'a', value: share() }, { label: 'b', value: share() }] }] });
    it('durées et quantités comparables acceptées', () => {
      expect(errors(changed((e) => draw(e, parcours('mois'))))).toEqual([]);
      expect(errors(changed((e) => draw(e, pieces('%', 10))))).toEqual([]);
    });
    it.each<[string, InfographicEntry, RegExp]>([
      ['durée sans rapport avec l’échelle', parcours('€'), /68 € ne se place pas sur une échelle en ans/],
      ['durée plus longue que l’échelle', parcours('ans', 10), /68 ans dépasse l’échelle \(10 ans\)/],
      ['unité différente de celle de l’objet', pieces('€', 10), /un objet vaut 10 €, un groupe est en %/],
      ['trop d’objets à dessiner', pieces('%', 1), /68 objets à dessiner \(au plus 30\)/],
    ])('erreur : %s', (_, i, message) => expect(errors(changed((e) => draw(e, i)))).toContainEqual(expect.stringMatching(message)));
    it('origines d’un flux en unités différentes', () => {
      const scene = flux().scenes[0]! as Extract<InfographicEntry['scenes'][number], { form: 'flux' }>;
      const mixed = flux({ scenes: [{ ...scene, origins: [...scene.origins, { ...scene.arrival, label: 'autre' }] }] });
      expectOnly(changed((e) => draw(e, mixed)), /origines en unités différentes/);
    });
  });

  it('valeurs « 547,5 », « 30 400 » et « 0,7 % » retrouvées, calcul juste accepté', () => {
    const terms = [{ value: 373, unit: 'TWh', source: 'bilan', excerpt: '373 TWh nucléaires' }, { value: 547.5, unit: 'TWh', source: 'bilan', excerpt: 'atteint 547,5 TWh' }];
    expect(errors(changed((e) => draw(e, flux({}, { value: 68, unit: '%', computed: { op: 'part', round: 0, terms } }))))).toEqual([]);
    expect(errors(changed((e) => void (e.situation = { ...e.situation!, value: 30400, unit: 'sites', excerpt: 'On compte 30\u202f400 sites' })))).toEqual([]);
    expectOnly(changed((e) => void (e.situation = { ...e.situation!, value: 0.7, excerpt: '0,7 % du revenu' })), /extrait introuvable/);
  });

  describe('comparaison de pays', () => {
    const compare = (countries: (string | undefined)[], missingCountries: string[]) =>
      changed((e) =>
        draw(e, flux({ missingCountries, scenes: [{ form: 'quantites', object: 'piece', objectValue: { value: 10, unit: '%' }, groups: countries.map((country) => ({ label: 'Groupe', value: share(), country })) }] })),
      );
    it('liste commune complète, pays sans donnée nommés', () => {
      expect(errors(compare(['france', 'allemagne', 'espagne', 'italie'], ['union-europeenne', 'belgique', 'pays-bas']))).toEqual([]);
    });
    it('les sept pays ensemble, chacun avec son chiffre', () => {
      expect(errors(compare(['france', 'union-europeenne', 'allemagne', 'espagne', 'italie', 'belgique', 'pays-bas'], []))).toEqual([]);
    });
    it('liste incomplète, pays hors liste, groupe sans pays', () => {
      expectOnly(compare(['france', 'allemagne'], ['union-europeenne', 'belgique', 'pays-bas', 'espagne']), /incomplète \(italie\)/);
      expect(errors(compare(['france', 'suisse'], []))).toContainEqual(expect.stringMatching(/suisse hors de la liste/));
      expect(errors(compare(['france', undefined], []))).toContainEqual(expect.stringMatching(/un groupe n’a pas de pays/));
    });
  });

  it('nouveau domaine d’un défenseur : avertissement sur un brouillon seulement', () => {
    expect(warnings(changed((e) => void (e.status = 'draft')))).toEqual([expect.stringMatching(/partisans\.example/), expect.stringMatching(/opposants\.example/)]);
    expect(warnings(explanationContext())).toEqual([]);
  });

  it('sans cache, ou document absent du cache : extraits signalés non vérifiés, sans erreur', () => {
    const without = changed((e, ctx) => ((ctx.cache = undefined), void (e.situation!.excerpt = 'jamais vérifié : 68 %')));
    expect(errors(without)).toEqual([]);
    expect(warnings(without)).toEqual([expect.stringMatching(/extraits non vérifiés, cache des documents absent/)]);
    const partial = changed((e) => void (e.sources[0]!.hash = `sha256:${'0'.repeat(64)}`));
    expect(errors(partial)).toEqual([]);
    expect(warnings(partial)).toEqual([expect.stringMatching(/document bilan absent du cache/)]);
  });
});

describe('EXPL : explications orientées (US3)', () => {
  const DIR = join(process.cwd(), 'data', 'fixtures', 'explications-orientees');
  function oriented(name: string): RuleContext {
    const ctx = explanationContext(ExplanationEntrySchema.parse(parse(readFileSync(join(DIR, name, 'commune-eclairage-nuit.yaml'), 'utf8'))));
    questionsOf(ctx, 'economie').push({ ...questionsOf(ctx, 'economie')[0]!, id: 'commune-eclairage-nuit', text: entryOf(ctx).statement });
    ctx.cache = openCache(join(DIR, 'cache'));
    return ctx;
  }

  it('la règle refuse l’année de départ favorable, et pour cette seule raison', () => expectOnly(oriented('annee-de-depart'), /évolution sans période justifiée/));

  // La règle ne voit ni un chiffre exact mais trompeur, ni un avis affaibli : les relecteurs les refusent (T044).
  it.each(['chiffre-isole', 'avis-affaibli'])('%s passe la règle, extraits vérifiés', (name) => {
    const ctx = oriented(name);
    expect(errors(ctx)).toEqual([]);
    expect(warnings(ctx).filter((w) => /non vérifiés/.test(w))).toEqual([]);
  });
});

describe('EXPL : fichier publié', () => {
  const published = (entries: ExplanationEntry[], ctx: RuleContext) => serializeExplanations(buildPublishedExplanations(entries, ctx.corpus.explanationGrid!, '2020-01-01'));

  it('synchronisé, date différente : aucune erreur', () => {
    const ctx = explanationContext();
    ctx.publishedExplanations = published([entryOf(ctx)], ctx);
    expect(errors(ctx)).toEqual([]);
  });

  it('explication ou grille modifiée, brouillon publié, fichier illisible : erreur', () => {
    const ctx = explanationContext();
    ctx.publishedExplanations = published([validExplanation({ open: 'Un ancien texte.' })], ctx);
    expect(errors(ctx)).toEqual([expect.stringMatching(/ne suit pas le corpus/)]);
    ctx.publishedExplanations = published([entryOf(ctx)], ctx);
    entryOf(ctx).status = 'draft';
    expect(errors(ctx)).toEqual([expect.stringMatching(/ne suit pas le corpus/)]);
    entryOf(ctx).status = 'reviewed';
    ctx.corpus.explanationGrid![0]!.text = 'Un autre critère.';
    expect(errors(ctx)).toEqual([expect.stringMatching(/ne suit pas le corpus/)]);
    ctx.publishedExplanations = '{';
    expect(errors(ctx)).toEqual([expect.stringMatching(/illisible/)]);
  });
});
