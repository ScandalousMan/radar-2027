// Lecture minimale d'une archive ZIP (014) : répertoire central, entrées stockées ou « deflate ».
// Aucune dépendance (principe VII) ; rien n'est extrait sur le disque, seul le contenu est rendu.
import { inflateRawSync } from 'node:zlib';

const END = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
/** Taille maximale d'une entrée décompressée : un scrutin pèse moins de 100 Ko. */
const MAX_ENTRY = 5_000_000;

export function* readZip(buffer: Buffer): Generator<{ name: string; read: () => Buffer }> {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== END) end--;
  if (end < 0) throw new Error('Archive ZIP illisible : fin de répertoire introuvable.');
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16);
  if (count === 0xffff || at === 0xffffffff) throw new Error('Archive ZIP64 non prise en charge.');
  for (let i = 0; i < count; i++) {
    if (buffer.readUInt32LE(at) !== CENTRAL) throw new Error('Archive ZIP illisible : répertoire central corrompu.');
    const method = buffer.readUInt16LE(at + 10);
    const size = buffer.readUInt32LE(at + 20);
    const nameLength = buffer.readUInt16LE(at + 28);
    const local = buffer.readUInt32LE(at + 42);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);
    at += 46 + nameLength + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
    yield {
      name,
      read: () => {
        if (buffer.readUInt32LE(local) !== LOCAL) throw new Error(`Archive ZIP illisible : ${name}.`);
        const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
        const data = buffer.subarray(start, start + size);
        if (method === 0) return data;
        if (method === 8) return inflateRawSync(data, { maxOutputLength: MAX_ENTRY });
        throw new Error(`Compression ZIP non prise en charge (${method}) : ${name}.`);
      },
    };
  }
}
