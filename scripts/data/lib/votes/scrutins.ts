// Scrutins publics de l'Assemblée nationale (014, FR-001 à FR-004) : projection des archives
// officielles sur les votes nominatifs des candidats et la répartition de leur groupe.
export const LEGISLATURES = ['15', '16', '17'] as const;
export type Legislature = (typeof LEGISLATURES)[number];

export type VoteSense = 'pour' | 'contre' | 'abstention' | 'non_votant';
export type GroupSplit = { group: string; pour: number; contre: number; abstention: number };
export type CandidateVote = { sense: VoteSense; group: GroupSplit; /** Le député a déclaré après coup un autre vote. */ corrected: boolean };

export type Scrutin = {
  legislature: Legislature;
  number: number;
  date: string;
  title: string;
  dossier: string | null;
  /** Vote sur l'ensemble d'un texte, et non sur un article ou un amendement. */
  whole: boolean;
  /** Le vote porte sur la suppression d'une disposition : son sens est inversé par rapport à elle. */
  deletion: boolean;
  votes: Record<string, CandidateVote>;
};

type Json = Record<string, unknown>;
const obj = (v: unknown): Json => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});
const list = (v: unknown): unknown[] => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
const text = (v: unknown): string => (typeof v === 'string' ? v : '');

const SENSES: Record<string, VoteSense> = { pours: 'pour', contres: 'contre', abstentions: 'abstention', nonVotants: 'non_votant', nonVotantsVolontaires: 'non_votant' };

/** Identifiants d'acteurs cités n'importe où dans un bloc de l'archive. */
function actorsIn(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(actorsIn);
  if (value === null || typeof value !== 'object') return [];
  return Object.entries(value).flatMap(([k, v]) => (k === 'acteurRef' && typeof v === 'string' ? [v] : actorsIn(v)));
}

/** `actors` : identifiant officiel (`PA…`) → candidat. L'identité ne repose jamais sur un nom. */
export function parseScrutin(raw: unknown, actors: ReadonlyMap<string, string>): Scrutin {
  const s = obj(obj(raw).scrutin);
  const legislature = text(s.legislature) as Legislature;
  const number = Number(s.numero);
  const date = text(s.dateScrutin);
  const title = text(s.titre);
  if (!LEGISLATURES.includes(legislature) || !Number.isInteger(number) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || title === '') throw new Error(`Scrutin illisible : ${text(s.uid) || 'sans identifiant'}.`);
  const corrected = new Set(actorsIn(s.miseAuPoint));
  const votes: Scrutin['votes'] = {};
  for (const g of list(obj(obj(obj(s.ventilationVotes).organe).groupes).groupe).map(obj)) {
    const vote = obj(g.vote);
    const count = obj(vote.decompteVoix);
    const group: GroupSplit = { group: text(g.organeRef), pour: Number(count.pour ?? 0), contre: Number(count.contre ?? 0), abstention: Number(count.abstentions ?? 0) };
    for (const [key, sense] of Object.entries(SENSES)) {
      for (const actor of actorsIn(obj(vote.decompteNominatif)[key])) {
        const candidate = actors.get(actor);
        if (candidate) votes[candidate] = { sense, group, corrected: corrected.has(actor) };
      }
    }
  }
  return {
    legislature,
    number,
    date,
    title,
    dossier: text(obj(obj(s.objet).dossierLegislatif).libelle) || null,
    whole: /^l['’]ensemble d/i.test(title),
    deletion: /amendements? (identiques )?de suppression|motion de rejet|motion tendant à (opposer|rejeter)/i.test(title),
    votes,
  };
}

/** Législature et numéro d'une page de scrutin de l'Assemblée (`www.` ou `questions.`, ancre admise), sinon `null`. */
export function assemblyScrutinRef(url: string): { legislature: number; number: number } | null {
  const m = /^https:\/\/(?:www\.|questions\.)?assemblee-nationale\.fr\/dyn\/(\d+)\/scrutins\/(\d+)\/?(?:#[\w-]*)?$/i.exec(url);
  return m ? { legislature: Number(m[1]), number: Number(m[2]) } : null;
}

export const scrutinUrl = (s: Pick<Scrutin, 'legislature' | 'number'>) => `https://www.assemblee-nationale.fr/dyn/${s.legislature}/scrutins/${s.number}`;

export const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/[’`]/g, "'")
    .toLowerCase();

export type Lead = Scrutin & { vote: CandidateVote; url: string };

/**
 * Pistes d'un candidat (FR-003) : votes exprimés dont l'objet ou le dossier contient l'un des termes.
 * Textes entiers d'abord, puis du plus récent au plus ancien. Ni position, ni valeur proposée.
 */
export function searchLeads(scrutins: readonly Scrutin[], candidate: string, terms: readonly string[]): Lead[] {
  const wanted = terms.map(fold).filter((t) => t.trim() !== '');
  return scrutins
    .flatMap((s) => {
      const vote = s.votes[candidate];
      if (!vote || vote.sense === 'non_votant') return [];
      const haystack = fold(`${s.title} ${s.dossier ?? ''}`);
      return wanted.some((t) => haystack.includes(t)) ? [{ ...s, vote, url: scrutinUrl(s) }] : [];
    })
    .sort((a, b) => Number(b.whole) - Number(a.whole) || b.date.localeCompare(a.date) || b.number - a.number);
}
