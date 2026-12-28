import { describe, expect, it } from 'vitest';
import { convertUnit, countFigures, countWords, ExplanationsSchema, figureLimit, COMPARISON_COUNTRIES, ILLUSTRATION_NAMES, InfographicSchema, type PublishedExplanation, type PublishedInfographic } from './explanations';

const value = (n: number, unit = '%') => ({ value: n, unit, source: 'bilan', page: '8' });

const base = (): PublishedExplanation => ({
  question: 'energie-exemple',
  checkedAt: '2026-12-28',
  situation: { text: 'La règle actuelle, en une phrase.', source: 'bilan', page: '8', value: 68, unit: '%', scope: 'France', year: 2025 },
  disagree: { text: 'Pour garder la règle.', sources: [{ source: 'bilan' }, { source: 'tribune', page: '2' }] },
  agree: { text: 'Pour changer la règle.', sources: [{ source: 'bilan' }, { source: 'tribune' }] },
  open: 'La date n’est pas précisée.',
  skipReminder: true,
  agreed: [],
  debated: [{ text: 'Un fait débattu.', source: 'bilan' }],
  sources: [
    { id: 'bilan', title: 'Bilan', publisher: 'Organisme', url: 'https://www.vie-publique.fr/x', publishedAt: '2026-02', accessedAt: '2026-12-28', kind: 'officielle' },
    { id: 'tribune', title: 'Tribune', publisher: 'Association', url: 'https://association.example/x', publishedAt: '2025', accessedAt: '2026-12-28', kind: 'defenseurs' },
  ],
});
const file = (explanations: unknown[]) => ({ updatedAt: '2026-12-28', checklist: [{ id: 'goal-not-fact', text: 'Critère.' }], explanations });
const ok = (explanations: unknown[]) => ExplanationsSchema.safeParse(file(explanations)).success;

const infographic = (scenes: unknown[], more = {}) => ({ title: 'D’où vient l’électricité', scenes, scope: 'France', year: 2025, textEquivalent: 'Une phrase.', ...more });
const SCENES: Record<string, Record<string, unknown>> = {
  flux: { form: 'flux', origins: [{ object: 'centrale-nucleaire', label: 'nucléaire', value: value(68) }], arrival: { object: 'ville', label: 'produits', value: value(547.5, 'TWh') } },
  parcours: { form: 'parcours', lines: [{ object: 'aide-revenu', label: 'RSA', current: value(5, 'ans'), effect: 'La durée est déjà de 5 ans.' }], scale: { max: 10, unit: 'ans' }, proposed: { value: 5, unit: 'ans' } },
  mecanisme: { form: 'mecanisme', steps: [{ object: 'commerce', text: 'Les employeurs versent moins.', value: value(77.3, 'milliards d’euros') }, { object: 'etat', text: 'L’État compense.' }] },
  'avant-apres': { form: 'avant-apres', before: 'Aujourd’hui', after: 'Avec la mesure', items: [{ object: 'etat', label: 'Budget', state: 'inchange', before: 'exclu', after: 'exclu' }, { object: 'ville', label: 'Société', state: 'change', before: 'exclu', after: 'ouvert' }] },
  quantites: { form: 'quantites', object: 'piece', objectValue: { value: 4, unit: '€' }, groups: [{ label: 'Au Smic', value: value(4, '€') }, { label: 'À 3,5 Smic', value: value(43, '€') }] },
  evolution: { form: 'evolution', dates: [{ year: 1990, object: 'ville', label: 'Début', value: value(10) }, { year: 2025, object: 'ville', label: 'Aujourd’hui', value: value(20) }], legalTarget: { year: 2030, label: 'Objectif', value: value(30) } },
};

describe('ExplanationsSchema', () => {
  it('accepte une liste vide et une explication complète', () => {
    expect(ok([])).toBe(true);
    expect(ok([base()])).toBe(true);
  });

  it('`situation` ou `infographic`, jamais les deux ni aucun', () => {
    const both = { ...base(), infographic: infographic([SCENES.flux]) };
    expect(ok([both])).toBe(false);
    expect(ok([{ ...both, situation: undefined }])).toBe(true);
    expect(ok([{ ...base(), situation: undefined }])).toBe(false);
  });

  it.each<[string, (e: PublishedExplanation) => unknown]>([
    ['champ inconnu', (e) => ({ ...e, author: 'claude' })],
    ['extrait publié', (e) => ({ ...e, situation: { ...e.situation, excerpt: 'x' } })],
    ['source en double', (e) => ({ ...e, sources: [...e.sources, e.sources[0]] })],
    ['source inconnue', (e) => ({ ...e, debated: [{ text: 'x', source: 'absente' }] })],
    ['valeur sans unité', (e) => ({ ...e, situation: { text: 'x', source: 'bilan', value: 3 } })],
    ['date de source invalide', (e) => ({ ...e, sources: e.sources.map((s) => ({ ...s, publishedAt: '02/2026' })) })],
    ['type de source inconnu', (e) => ({ ...e, sources: e.sources.map((s) => ({ ...s, kind: 'blog' })) })],
    ['points ouverts vides', (e) => ({ ...e, open: '' })],
  ])('refuse : %s', (_, mutate) => expect(ok([mutate(base())])).toBe(false));

  it('refuse deux explications de la même question', () => expect(ok([base(), base()])).toBe(false));
});

describe('InfographicSchema', () => {
  it.each(Object.keys(SCENES))('forme %s', (form) => expect(InfographicSchema.safeParse(infographic([SCENES[form]])).error).toBeUndefined());

  it('une ou deux scènes', () => {
    expect(InfographicSchema.safeParse(infographic([])).success).toBe(false);
    expect(InfographicSchema.safeParse(infographic([SCENES.quantites, SCENES.mecanisme])).success).toBe(true);
    expect(InfographicSchema.safeParse(infographic([SCENES.flux, SCENES.flux, SCENES.flux])).success).toBe(false);
  });

  it('valeur sourcée ou calculée, jamais les deux', () => {
    const computed = { value: 68, unit: '%', computed: { op: 'part', terms: [value(373, 'TWh'), value(547.5, 'TWh')], round: 0 } };
    const scene = (v: unknown) => ({ ...SCENES.flux, arrival: { object: 'ville', label: 'x', value: v } });
    expect(InfographicSchema.safeParse(infographic([scene(computed)])).success).toBe(true);
    expect(InfographicSchema.safeParse(infographic([scene({ ...computed, source: 'bilan' })])).success).toBe(false);
    expect(InfographicSchema.safeParse(infographic([scene({ value: 1, unit: '%' })])).success).toBe(false);
  });

  it('refuse une forme, un objet, un pays ou un champ inconnu', () => {
    expect(InfographicSchema.safeParse(infographic([{ ...SCENES.flux, form: 'barres' }])).success).toBe(false);
    expect(InfographicSchema.safeParse(infographic([{ ...SCENES.quantites, object: 'drapeau' }])).success).toBe(false);
    expect(InfographicSchema.safeParse(infographic([SCENES.flux], { missingCountries: ['suisse'] })).success).toBe(false);
    expect(InfographicSchema.safeParse(infographic([SCENES.flux], { conclusion: 'x' })).success).toBe(false);
  });

  it('quatre groupes au plus, sept pour une comparaison de pays', () => {
    const groups = (n: number, country?: string[]) => infographic([{ ...SCENES.quantites, groups: Array.from({ length: n }, (_, i) => ({ label: `Groupe ${i}`, value: value(8), ...(country?.[i] ? { country: country[i] } : {}) })) }]);
    const ok = (i: unknown) => InfographicSchema.safeParse(i).success;
    expect(ok(groups(4))).toBe(true);
    expect(ok(groups(5))).toBe(false);
    expect(ok(groups(7, [...COMPARISON_COUNTRIES]))).toBe(true);
    expect(ok(groups(7, COMPARISON_COUNTRIES.slice(0, 6)))).toBe(false);
    expect(ok(groups(8, [...COMPARISON_COUNTRIES, 'france']))).toBe(false);
  });

  it('avant et après : `inchange` et `change` disent vrai', () => {
    const items = (SCENES['avant-apres']!.items as object[]).map((i) => ({ ...i, state: 'change' }));
    expect(InfographicSchema.safeParse(infographic([{ ...SCENES['avant-apres'], items }])).success).toBe(false);
  });

  it('options ouvertes et période facultatives', () => {
    const more = { openOptions: { question: 'Qu’est-ce qui change ?', options: [{ object: 'renouvelables', label: 'Plus' }, { object: 'ampoule', label: 'Moins' }] }, period: { from: 1990, reason: 'debut-de-serie' } };
    expect(InfographicSchema.safeParse(infographic([SCENES.evolution], more)).success).toBe(true);
  });
});

describe('aides de comptage', () => {
  it('un mot contient une lettre ou un chiffre ; l’élision ne coupe pas', () => {
    expect(countWords('L’eau : 5 % de plus !')).toBe(4);
    expect(countWords('  ')).toBe(0);
  });

  it('compte les chiffres affichés, pas les termes d’un calcul ni l’échelle', () => {
    const count = (...forms: string[]) => countFigures(infographic(forms.map((f) => SCENES[f])) as PublishedInfographic);
    expect(count('flux')).toBe(2);
    expect(count('parcours')).toBe(2);
    expect(count('quantites', 'mecanisme')).toBe(3);
    expect(count('avant-apres')).toBe(0);
    expect(count('evolution')).toBe(3);
  });

  it('cinq chiffres au plus, sauf une comparaison de pays, qui en montre un par pays', () => {
    const compare = (n: number) => infographic([{ ...SCENES.quantites, groups: COMPARISON_COUNTRIES.slice(0, n).map((country) => ({ label: country, value: value(8), country })) }]) as PublishedInfographic;
    expect(figureLimit(infographic([SCENES.flux]) as PublishedInfographic)).toBe(5);
    expect(figureLimit(compare(4))).toBe(5);
    expect(figureLimit(compare(7))).toBe(7);
  });

  it('durées ramenées à une même unité, rien entre deux unités sans rapport', () => {
    expect(convertUnit(3, 'mois', 'ans')).toBe(0.25);
    expect(convertUnit(1, 'an', 'ans')).toBe(1);
    expect(convertUnit(2, 'années', 'mois')).toBe(24);
    expect(convertUnit(40, '€', '€')).toBe(40);
    expect(convertUnit(40, '€', 'ans')).toBeNull();
  });

  it('noms d’illustration uniques', () => expect(new Set(ILLUSTRATION_NAMES).size).toBe(ILLUSTRATION_NAMES.length));
});
