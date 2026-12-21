// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import { resolvePaths, type DataPaths } from './lib/cli';
import { parseScrutin, searchLeads, type Scrutin } from './lib/votes/scrutins';
import { readZip } from './lib/votes/zip';
import { fetchArchives, loadScrutins, renderLead, votesDir } from './votes';

/** Archive ZIP de test : entrées « deflate » ou stockées. */
function zip(files: Record<string, string>, method: 0 | 8 = 8): Buffer {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const raw = Buffer.from(content);
    const data = method === 8 ? deflateRawSync(raw) : raw;
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(method, 8);
    head.writeUInt32LE(crc32(raw), 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt32LE(raw.length, 22);
    head.writeUInt16LE(Buffer.byteLength(name), 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(method, 10);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(Buffer.byteLength(name), 28);
    central.writeUInt32LE(offset, 42);
    locals.push(head, Buffer.from(name), data);
    centrals.push(central, Buffer.from(name));
    offset += 30 + Buffer.byteLength(name) + data.length;
  }
  const directory = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

const voter = (id: string) => ({ acteurRef: id, mandatRef: 'PM1' });
const scrutin = (number: number, titre: string, nominatif: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({
  scrutin: {
    uid: `VTANR5L17V${number}`,
    numero: String(number),
    legislature: '17',
    dateScrutin: '2025-05-07',
    titre,
    objet: { dossierLegislatif: { libelle: 'Accès aux soins' } },
    ventilationVotes: { organe: { groupes: { groupe: { organeRef: 'PO1', vote: { decompteVoix: { pour: '12', contre: '106', abstentions: '2' }, decompteNominatif: nominatif } } } } },
    ...extra,
  },
});
const ACTORS = new Map([
  ['PA1', 'dupont'],
  ['PA2', 'martin'],
]);

describe('lecture ZIP', () => {
  it.each([0, 8] as const)('méthode %i : noms et contenus rendus', (method) => {
    const files = { 'json/a.json': '{"é":1}', 'json/b.json': 'x'.repeat(5000) };
    expect(Object.fromEntries([...readZip(zip(files, method))].map((e) => [e.name, e.read().toString('utf8')]))).toEqual(files);
  });

  it('refuse un fichier qui n’est pas une archive', () => {
    expect(() => [...readZip(Buffer.from('page d’erreur HTML, sans archive'))]).toThrow(/illisible/);
  });
});

describe('scrutin', () => {
  it('votant unique (objet) ou multiple (liste), par identifiant et jamais par nom', () => {
    const s = parseScrutin(scrutin(1, "l'ensemble de la proposition de loi", { pours: { votant: voter('PA1') }, contres: { votant: [voter('PA9'), voter('PA2')] }, abstentions: null }), ACTORS);
    expect(Object.fromEntries(Object.entries(s.votes).map(([k, v]) => [k, v.sense]))).toEqual({ dupont: 'pour', martin: 'contre' });
    expect(s.votes.dupont!.group).toEqual({ group: 'PO1', pour: 12, contre: 106, abstention: 2 });
    expect(s).toMatchObject({ whole: true, deletion: false, dossier: 'Accès aux soins' });
  });

  it('signale la suppression d’une disposition et la mise au point du député', () => {
    const s = parseScrutin(scrutin(2, "l'amendement de suppression n° 4 de M. X à l'article premier", { contres: { votant: voter('PA1') } }, { miseAuPoint: { pours: [null, { votant: voter('PA1') }] } }), ACTORS);
    expect(s).toMatchObject({ whole: false, deletion: true });
    expect(s.votes.dupont!.corrected).toBe(true);
    expect(renderLead({ ...s, vote: s.votes.dupont!, url: 'u' })).toMatch(/sens à inverser.*MISE AU POINT/);
  });

  it('refuse un scrutin sans numéro, date ou objet', () => {
    expect(() => parseScrutin({ scrutin: { uid: 'V1', legislature: '17' } }, ACTORS)).toThrow(/Scrutin illisible : V1/);
  });
});

describe('recherche', () => {
  const build = (n: number, titre: string, key: string) => parseScrutin(scrutin(n, titre, { [key]: { votant: voter('PA1') } }), ACTORS);
  const all: Scrutin[] = [build(1, "l'article 2 sur les déserts médicaux", 'pours'), build(2, "l'ensemble du texte sur les déserts médicaux", 'contres'), build(3, "l'ensemble sur les Déserts Medicaux", 'nonVotants'), build(4, "l'amendement n° 1 sur la pêche", 'pours')];

  it('textes entiers d’abord, sans accents ni casse, non-votants exclus', () => {
    expect(searchLeads(all, 'dupont', ['deserts medicaux']).map((l) => l.number)).toEqual([2, 1]);
    expect(searchLeads(all, 'dupont', ['accès aux soins']).map((l) => l.number)).toEqual([2, 4, 1]);
  });

  it('aucun vote : aucune piste, aucun terme vide accepté', () => {
    expect(searchLeads(all, 'martin', ['déserts'])).toEqual([]);
    expect(searchLeads(all, 'dupont', [' '])).toEqual([]);
  });
});

describe('cache des archives', () => {
  let dir = '';
  afterEach(() => rmSync(dir, { recursive: true, force: true }));
  const response = (body: Buffer, ok = true) => async () => ({ ok, status: ok ? 200 : 503, headers: { get: () => null }, arrayBuffer: async () => new Uint8Array(body).buffer });
  const pathsIn = (): DataPaths => {
    dir = mkdtempSync(join(tmpdir(), 'votes-'));
    return { ...resolvePaths(), cacheDir: join(dir, 'sources') };
  };

  it('écrit archive et métadonnées, puis relit les seuls scrutins citant un candidat', async () => {
    const paths = pathsIn();
    const body = zip({ 'json/1.json': JSON.stringify(scrutin(1, "l'ensemble", { pours: { votant: voter('PA1') } })), 'json/2.json': JSON.stringify(scrutin(2, "l'ensemble", { pours: { votant: voter('PA9') } })) });
    const [meta] = await fetchArchives(paths, ['17'], response(body), '2026-12-21');
    expect(meta).toMatchObject({ scrutins: 2, fetchedAt: '2026-12-21' });
    expect(JSON.parse(readFileSync(join(votesDir(paths), '17.json'), 'utf8'))).toEqual(meta);
    expect(loadScrutins(paths, ACTORS).map((s) => s.number)).toEqual([1]);
    expect(loadScrutins(paths, ACTORS).map((s) => s.number)).toEqual([1]);
    // Un nouvel identifiant ou une nouvelle archive invalide l'index.
    expect(loadScrutins(paths, new Map([...ACTORS, ['PA9', 'durand']])).map((s) => s.number)).toEqual([1, 2]);
    await fetchArchives(paths, ['17'], response(zip({ 'json/3.json': JSON.stringify(scrutin(3, "l'ensemble", { pours: { votant: voter('PA1') } })) })), '2026-12-22');
    expect(loadScrutins(paths, ACTORS).map((s) => s.number)).toEqual([3]);
  });

  it('refuse une réponse en erreur et un cache absent', async () => {
    const paths = pathsIn();
    await expect(fetchArchives(paths, ['17'], response(Buffer.alloc(0), false))).rejects.toThrow(/inaccessible \(503\)/);
    expect(() => loadScrutins(paths, ACTORS)).toThrow(/data:votes fetch/);
  });
});
