// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { validExplanation } from '../rules/testing';
import { ExplanationEntrySchema, InfographicEntrySchema, REVIEW_ROLES } from './explanation';

const parse = (value: unknown) => ExplanationEntrySchema.safeParse(value);
const figure = { value: 68, unit: '%', source: 'bilan', page: 8, excerpt: 'soit 68 %', latestAvailable: true };
const infographic = (scenes: unknown[], more = {}) => ({ title: 'Titre', scenes, scope: 'France', year: 2025, ...more });

describe('ExplanationEntrySchema', () => {
  it('accepte une explication complète ; page et date numériques lues comme du texte', () => {
    const e = validExplanation();
    const parsed = ExplanationEntrySchema.parse({ ...e, situation: { ...e.situation, page: 8 }, sources: e.sources.map((s) => ({ ...s, publishedAt: 2026 })) });
    expect(parsed.situation!.page).toBe('8');
    expect(parsed.sources[0]!.publishedAt).toBe('2026');
  });

  it('listes facultatives vides par défaut', () => {
    const e = { ...validExplanation() } as Record<string, unknown>;
    for (const key of ['agreed', 'debated', 'checklist', 'reviews']) delete e[key];
    expect(ExplanationEntrySchema.parse(e)).toMatchObject({ agreed: [], debated: [], checklist: {}, reviews: [] });
  });

  it.each<[string, object]>([
    ['champ inconnu', { note: 'x' }],
    ['état inconnu', { status: 'published' }],
    ['question invalide', { question: 'Énergie' }],
    ['rappel absent', { skipReminder: undefined }],
    ['date invalide', { checkedAt: '28/12/2026' }],
    ['source en double', { sources: [...validExplanation().sources, validExplanation().sources[0]] }],
    ['source sans empreinte', { sources: validExplanation().sources.map((s) => ({ ...s, hash: undefined })) }],
    ['date de source invalide', { sources: validExplanation().sources.map((s) => ({ ...s, publishedAt: 'mars 2026' })) }],
    ['relecture au rôle inconnu', { reviews: [{ role: 'ami', by: 'adrien', at: '2026-12-28', verdict: 'acceptee' }] }],
  ])('refuse : %s', (_, override) => expect(parse({ ...validExplanation(), ...override }).success).toBe(false));

  it('quatre rôles de relecture', () => expect(REVIEW_ROLES).toEqual(['neutralite', 'partisan', 'opposant', 'exterieure']));
});

describe('InfographicEntrySchema', () => {
  it('garde extraits, `latestAvailable`, `country` et `missingCountries`', () => {
    const groups = [{ label: 'France', value: figure, country: 'france' }, { label: 'Italie', value: figure, country: 'italie' }];
    const parsed = InfographicEntrySchema.parse(infographic([{ form: 'quantites', object: 'piece', objectValue: { value: 10, unit: '%' }, groups }], { missingCountries: ['belgique'] }));
    expect(parsed).toMatchObject({ missingCountries: ['belgique'], scenes: [{ groups: [{ country: 'france', value: { excerpt: 'soit 68 %', latestAvailable: true } }, {}] }] });
  });

  it('un objet ou un pays inconnu est chargé : la règle EXPL le désigne', () => {
    expect(InfographicEntrySchema.safeParse(infographic([{ form: 'mecanisme', steps: [{ object: 'drapeau', text: 'a' }, { object: 'ville', text: 'b' }] }])).success).toBe(true);
  });

  it('valeur calculée à partir de termes sourcés', () => {
    const computed = { value: 5, unit: '%', computed: { op: 'reste', terms: [figure], round: 0 } };
    const scene = (value: unknown) => infographic([{ form: 'mecanisme', steps: [{ object: 'ville', text: 'a', value }, { object: 'ville', text: 'b' }] }]);
    expect(InfographicEntrySchema.safeParse(scene(computed)).success).toBe(true);
    expect(InfographicEntrySchema.safeParse(scene({ ...computed, computed: { ...computed.computed, op: 'moyenne' } })).success).toBe(false);
    expect(InfographicEntrySchema.safeParse(scene({ ...computed, computed: { ...computed.computed, terms: [] } })).success).toBe(false);
  });

  it('trois scènes ou une forme inconnue : refusées', () => {
    const scene = { form: 'mecanisme', steps: [{ object: 'ville', text: 'a' }, { object: 'ville', text: 'b' }] };
    expect(InfographicEntrySchema.safeParse(infographic([scene, scene, scene])).success).toBe(false);
    expect(InfographicEntrySchema.safeParse(infographic([{ ...scene, form: 'barres' }])).success).toBe(false);
  });
});
