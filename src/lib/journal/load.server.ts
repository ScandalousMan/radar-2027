// Lecture du journal des changements au build (012, FR-017), pour la page `/journal` seulement.
// La forme et la correspondance avec les versions publiées sont vérifiées par `pnpm data:validate`
// (règle JOURNAL) ; `src/` n'importe pas le schéma de `scripts/`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export type JournalChange = { kind: 'candidat' | 'position' | 'question' | 'methode' | 'site'; text: string; reports: number[] };
export type JournalEntry = { version: number; date: string; summary: string; changes: JournalChange[] };

export const JOURNAL_FILE = join(process.cwd(), 'data', 'corpus', 'journal.yaml');

type RawEntry = Omit<JournalEntry, 'changes'> & { changes: (Omit<JournalChange, 'reports'> & { reports?: number[] })[] };

/** Entrées du journal, version la plus récente en premier. Un fichier absent fait échouer le build. */
export function readJournalAtBuild(file: string = JOURNAL_FILE): JournalEntry[] {
  const entries = parse(readFileSync(file, 'utf8')) as RawEntry[];
  return entries
    .map((e) => ({ ...e, date: String(e.date), changes: e.changes.map((c) => ({ ...c, reports: c.reports ?? [] })) }))
    .sort((a, b) => b.version - a.version);
}
