// @vitest-environment node
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import registry from '../../../public/data/versions.json';
import { readJournalAtBuild } from './load.server';

describe('readJournalAtBuild', () => {
  it('journal réel : une entrée par version publiée, la plus récente en premier', () => {
    expect(readJournalAtBuild().map((e) => e.version)).toEqual(registry.versions.map((v) => v.number).reverse());
  });

  it('complète `reports` et trie', () => {
    const file = join(mkdtempSync(join(tmpdir(), 'journal-')), 'journal.yaml');
    writeFileSync(
      file,
      '- { version: 1, date: 2026-11-15, summary: a, changes: [{ kind: site, text: t }] }\n- { version: 2, date: 2026-11-16, summary: b, changes: [{ kind: site, text: u, reports: [4] }] }\n',
    );
    const [second, first] = readJournalAtBuild(file);
    expect(second!.changes[0]!.reports).toEqual([4]);
    expect(first!.changes[0]!.reports).toEqual([]);
    expect(first!.date).toBe('2026-11-15');
  });
});
