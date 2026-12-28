// Données fictives des stories et des tests : une commune inventée, aucune valeur réelle.
import type { ExplanationSource, PublishedInfographic } from '@/core/dataset';

const value = (n: number, unit = '%', page = '8') => ({ value: n, unit, source: 'bilan', page });

export const SOURCES: ExplanationSource[] = [
  { id: 'bilan', title: 'Bilan annuel (document fictif)', publisher: 'Commune fictive', url: 'https://example.org/bilan', publishedAt: '2026-02', accessedAt: '2026-12-28', kind: 'officielle' },
  { id: 'comptes', title: 'Comptes (document fictif)', publisher: 'Observatoire fictif', url: 'https://example.org/comptes', publishedAt: '2026', accessedAt: '2026-12-28', kind: 'institution' },
];

const base = { scope: 'Données fictives, commune inventée', year: 2025 };

export const FLUX = {
  ...base,
  title: 'D’où vient l’électricité de la commune',
  scenes: [
    {
      form: 'flux',
      origins: [
        { object: 'centrale-nucleaire', label: 'nucléaire', value: value(60) },
        { object: 'renouvelables', label: 'renouvelables', value: value(30, '%', '9') },
        { object: 'centrale-gaz', label: 'gaz et autres', value: value(10, '%', '9') },
      ],
      arrival: { object: 'ville', label: 'consommés en un an', value: value(12.5, 'GWh') },
    },
  ],
  textEquivalent: 'Dans cette commune fictive, 60 % de l’électricité vient du nucléaire, 30 % des renouvelables et 10 % du gaz et d’autres sources.',
} satisfies PublishedInfographic;

export const OPTIONS = {
  ...FLUX,
  openOptions: {
    question: 'Si la part du nucléaire baisse, qu’est-ce qui change ?',
    options: [
      { object: 'renouvelables', label: 'Plus de renouvelables' },
      { object: 'centrale-gaz', label: 'Plus de gaz' },
      { object: 'pylone', label: 'Plus d’achats à l’étranger' },
      { object: 'ampoule', label: 'Moins de consommation' },
    ],
  },
} satisfies PublishedInfographic;

export const PARCOURS = {
  ...base,
  title: 'Combien d’années faut-il attendre pour recevoir ces aides ?',
  scenes: [
    {
      form: 'parcours',
      lines: [
        { object: 'aide-handicap', label: 'Aide fictive au handicap', current: value(3, 'mois'), effect: 'Il faudrait attendre 5 ans.' },
        { object: 'aide-revenu', label: 'Aide fictive au revenu', current: value(5, 'ans'), effect: 'La durée est déjà de 5 ans.' },
        { object: 'aide-vieillesse', label: 'Aide fictive à la vieillesse', current: value(10, 'ans'), effect: 'La durée est déjà plus longue.' },
      ],
      scale: { max: 10, unit: 'ans' },
      proposed: { value: 5, unit: 'ans' },
    },
  ],
  textEquivalent: 'La durée demandée va de 3 mois à 10 ans selon l’aide.',
} satisfies PublishedInfographic;

const STEPS = {
  form: 'mecanisme',
  steps: [
    { object: 'commerce', text: 'Les employeurs versent moins de cotisations', value: value(7.3, 'milliards d’euros') },
    { object: 'etat', text: 'L’État compense avec une part de la TVA' },
    { object: 'protection-sociale', text: 'L’argent finance la santé, les retraites et le chômage' },
  ],
} satisfies PublishedInfographic['scenes'][number];

export const MECANISME = {
  ...base,
  title: 'Qui paie la différence ?',
  scenes: [STEPS],
  textEquivalent: 'Les employeurs versent moins, l’État compense, et l’argent finance la protection sociale.',
} satisfies PublishedInfographic;

export const AVANT_APRES = {
  ...base,
  title: 'Sur quels sujets la commune peut-elle consulter ses habitants ?',
  scenes: [
    {
      form: 'avant-apres',
      before: 'Aujourd’hui',
      after: 'Avec la mesure',
      items: [
        { object: 'etat', label: 'Services publics', state: 'inchange', before: 'Possible', after: 'Possible' },
        { object: 'protection-sociale', label: 'Aides sociales', state: 'change', before: 'Impossible', after: 'Possible' },
      ],
    },
  ],
  textEquivalent: 'La consultation reste possible sur les services publics et le devient sur les aides sociales.',
} satisfies PublishedInfographic;

export const QUANTITES = {
  ...base,
  title: 'Cotisations versées pour 100 € de salaire brut',
  scenes: [
    { form: 'quantites', object: 'piece', objectValue: { value: 4, unit: '€' }, groups: [{ label: 'Pour un salaire fictif bas', value: value(4, '€') }, { label: 'Pour un salaire fictif élevé', value: value(42, '€') }] },
  ],
  textEquivalent: 'L’employeur verse 4 € pour le salaire bas et 42 € pour le salaire élevé.',
} satisfies PublishedInfographic;

export const DEUX_FORMES = { ...QUANTITES, scenes: [...QUANTITES.scenes, STEPS] } satisfies PublishedInfographic;

export const SEPT_PAYS = {
  ...base,
  title: 'Part d’une dépense fictive dans sept pays',
  scenes: [
    {
      form: 'quantites',
      object: 'piece',
      objectValue: { value: 5, unit: '%' },
      groups: [
        { label: 'France', country: 'france', value: value(57) },
        { label: 'Moyenne de l’Union européenne', country: 'union-europeenne', value: value(49) },
        { label: 'Allemagne', country: 'allemagne', value: value(48) },
        { label: 'Espagne', country: 'espagne', value: value(45) },
        { label: 'Italie', country: 'italie', value: value(51) },
        { label: 'Belgique', country: 'belgique', value: value(54) },
        { label: 'Pays-Bas', country: 'pays-bas', value: value(43) },
      ],
    },
  ],
  textEquivalent: 'La part fictive va de 43 % aux Pays-Bas à 57 % en France.',
} satisfies PublishedInfographic;

export const PAYS_SANS_DONNEE = {
  ...SEPT_PAYS,
  scenes: [{ ...SEPT_PAYS.scenes[0]!, groups: SEPT_PAYS.scenes[0]!.groups.slice(0, 5) }],
  missingCountries: ['belgique', 'pays-bas'],
} satisfies PublishedInfographic;

export const EVOLUTION = {
  ...base,
  title: 'Part de l’électricité renouvelable dans la commune',
  period: { from: 1990, reason: 'debut-de-serie' },
  scenes: [
    {
      form: 'evolution',
      dates: [
        { year: 1990, object: 'centrale-gaz', label: 'premier relevé', value: value(4) },
        { year: 2010, object: 'ampoule', label: 'relevé intermédiaire', value: value(12) },
        { year: 2025, object: 'renouvelables', label: 'dernier relevé', value: { ...value(30), source: 'comptes', page: '2' } },
      ],
      legalTarget: { year: 2030, label: 'dans la production totale', value: value(40) },
    },
  ],
  textEquivalent: 'La part passe de 4 % en 1990 à 30 % en 2025. La loi vise 40 % en 2030.',
} satisfies PublishedInfographic;

export const ALL: Record<string, PublishedInfographic> = { FLUX, OPTIONS, PARCOURS, MECANISME, AVANT_APRES, QUANTITES, DEUX_FORMES, SEPT_PAYS, PAYS_SANS_DONNEE, EVOLUTION };
