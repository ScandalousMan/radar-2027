// Mots et tournures écartés par la charte de rédaction (016, FR-015, docs/charte-redaction.md).
// Lus par `pnpm check:wording`, qui signale sans bloquer. La charte écarte aussi « point » (au sens
// de mesure) et « partagé » (au sens de mitigé) : ces mots ont trop d'emplois justes pour un motif.

export type WordingRule = {
  pattern: RegExp;
  advice: string;
  /** La règle ne vaut que pour les clés qui commencent ainsi. */
  keys?: string;
};

export type WordingFinding = { key: string; excerpt: string; advice: string[] };

export type MessageTree = { [key: string]: string | MessageTree };

/** Mot entier, accents compris : `\b` ne connaît que les lettres sans accent. */
const word = (source: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${source})(?![\\p{L}\\p{N}])`, 'iu');

export const WORDING_RULES: readonly WordingRule[] = [
  // Vocabulaire.
  { pattern: word('thèmes?'), advice: '« sujet » plutôt que « thème »' },
  { pattern: word('priorités?'), advice: '« sujet clé » plutôt que « priorité »' },
  { pattern: word('enjeux?'), advice: '« mesure » plutôt que « enjeu »' },
  { pattern: word('affinités?|alignements?|taux d’accord'), advice: '« score de proximité » ou « proximité »' },
  { pattern: word('plafonds?|plafonn(?:é|és|ée|ées|er|ement)'), advice: 'dire la règle en une phrase, sans « plafond »' },
  { pattern: word('concordances?'), advice: '« être d’accord » plutôt que « concordance »' },
  { pattern: word('très proches?'), advice: '« très aligné » plutôt que « très proche »' },
  { pattern: word('là où vous vous rejoignez'), advice: '« Vous êtes le plus alignés »' },
  { pattern: word('(?:non )?calculables?'), advice: '« données insuffisantes » ou « pas assez de données »' },
  { pattern: word('exploitables?'), advice: 'dire ce qu’il faut avoir, sans « exploitable »' },
  { pattern: word('neutre / sans avis'), advice: '« Neutre » et « Sans avis » sont deux choses' },
  { pattern: word('ignorer|ignorez'), advice: '« passer la question »' },
  { pattern: word('messages?'), advice: '« évènement anonyme » plutôt que « message »', keys: 'privacy.' },
  { pattern: word('bandes?'), advice: 'mot interne au projet : dire « très aligné », « mitigé »…' },
  { pattern: word('couvertures?'), advice: 'mot interne au projet : « position connue sur … % des questions »' },
  // Tournures.
  { pattern: /;\s*[^\s]/u, advice: 'une phrase par idée, sans point-virgule' },
  { pattern: word('n’est pas un jugement'), advice: 'supprimer la négation qui rassure, ou dire la règle' },
  { pattern: word('(?:n’a|n’ont) pas pu être'), advice: 'dire qui agit : « ne se sont pas chargés »' },
  { pattern: /(?:(?<!\p{L})ni(?!\p{L}).*){3}/iu, advice: 'une liste utile ou deux phrases, pas un triple « ni »' },
];

/** Clé → raison. Une exception sans raison ou sur une clé disparue est une erreur. */
const LAWYER_FILE = 'Exemplarité : seul le vocabulaire change avant l’envoi du dossier à l’avocat (016, R2 et FR-016)';

export const WORDING_EXCEPTIONS: Readonly<Record<string, string>> = {
  'methodology.candidates.intro': 'texte gardé par le propriétaire (textes.md n° 117)',
  'ui.coverageList.coverageLabel': '« Couverture » est le mot que définit methodology.candidates.intro, gardé par le propriétaire (n° 117)',
  'privacy.measured.intro': 'texte écrit par le propriétaire (n° 142) : les trois « ni » sont la liste utile de ce qui n’est pas envoyé',
  'methodology.exemplarity.intro': LAWYER_FILE,
  'methodology.exemplarity.exampleNone': LAWYER_FILE,
};

const flatten = (tree: MessageTree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) => (typeof value === 'string' ? [[prefix + key, value] as [string, string]] : flatten(value, `${prefix}${key}.`)));

export const messageCount = (messages: MessageTree) => flatten(messages).length;

const WIDTH = 80;

function excerptAt(text: string, index: number) {
  if (text.length <= WIDTH) return text;
  const start = Math.max(0, Math.min(index - WIDTH / 2, text.length - WIDTH));
  return `${start > 0 ? '…' : ''}${text.slice(start, start + WIDTH)}${start + WIDTH < text.length ? '…' : ''}`;
}

export function findWording(messages: MessageTree, exceptions: Readonly<Record<string, string>> = WORDING_EXCEPTIONS): WordingFinding[] {
  return flatten(messages).flatMap(([key, value]) => {
    if (Object.hasOwn(exceptions, key)) return [];
    // Les noms des variables ICU ne sont pas lus par la personne.
    const text = value.replace(/\{\s*[A-Za-z_]\w*/g, '{');
    const hits = WORDING_RULES.filter((rule) => !rule.keys || key.startsWith(rule.keys)).flatMap((rule) => {
      const match = rule.pattern.exec(text);
      return match ? [{ index: match.index, advice: rule.advice }] : [];
    });
    if (hits.length === 0) return [];
    return [{ key, excerpt: excerptAt(text, Math.min(...hits.map((h) => h.index))), advice: hits.map((h) => h.advice) }];
  });
}

export function exceptionErrors(messages: MessageTree, exceptions: Readonly<Record<string, string>>): string[] {
  const keys = new Set(flatten(messages).map(([key]) => key));
  return Object.entries(exceptions).flatMap(([key, reason]) => [
    ...(keys.has(key) ? [] : [`clé d’exception inconnue : ${key}`]),
    ...(reason.trim() ? [] : [`exception sans raison : ${key}`]),
  ]);
}
