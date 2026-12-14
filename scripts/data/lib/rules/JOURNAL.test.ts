import { describe, expect, it } from 'vitest';
import type { JournalEntry } from '../schema';
import { JOURNAL } from './JOURNAL';
import { ids, minimalContext } from './testing';
import type { RuleContext } from './types';

const entry = (version: number, date: string): JournalEntry => ({ version, date, summary: 'r', changes: [{ kind: 'site', text: 't', reports: [] }] });

function context(journal: JournalEntry[] | undefined): RuleContext {
  const ctx = minimalContext();
  ctx.corpus.journal = journal;
  const version = (number: number, publishedAt: string) => ({ number, publishedAt, questionCount: 1, candidateCount: 1, mainHash: `sha256:${'0'.repeat(64)}`, detailHashes: {} });
  ctx.published = { registry: { current: 2, versions: [version(1, '2026-11-15'), version(2, '2026-11-16')] }, current: null, files: new Map() };
  return ctx;
}

const complete = [entry(1, '2026-11-15'), entry(2, '2026-11-16')];

describe('JOURNAL', () => {
  it('muette sans journal, et sur un journal complet', () => {
    expect(ids(JOURNAL, context(undefined))).toEqual([]);
    expect(ids(JOURNAL, context(complete))).toEqual([]);
  });

  it.each([
    ['entrée manquante', [complete[0]!], ['2']],
    ['date fausse', [complete[0]!, entry(2, '2026-11-17')], ['2']],
    ['version en double', [...complete, entry(2, '2026-11-16')], ['2']],
    ['version non publiée', [...complete, entry(3, '2026-11-20')], ['3']],
    ['ordre décroissant', [complete[1]!, complete[0]!], ['1']],
  ])('%s', (_, journal, expected) => {
    expect(ids(JOURNAL, context(journal))).toEqual(expected);
  });
});
