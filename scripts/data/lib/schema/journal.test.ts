import { describe, expect, it } from 'vitest';
import { JournalEntrySchema } from './journal';

const entry = { version: 1, date: '2026-11-15', summary: 'Première publication.', changes: [{ kind: 'site', text: 'Mise en ligne.' }] };

describe('JournalEntrySchema', () => {
  it('accepte une entrée ; reports vide par défaut', () => {
    expect(JournalEntrySchema.parse(entry).changes[0]!.reports).toEqual([]);
  });

  it.each([
    ['version nulle', { ...entry, version: 0 }],
    ['date mal formée', { ...entry, date: '15/11/2026' }],
    ['résumé vide', { ...entry, summary: ' ' }],
    ['aucun changement', { ...entry, changes: [] }],
    ['nature inconnue', { ...entry, changes: [{ kind: 'autre', text: 'x' }] }],
    ['ticket nul', { ...entry, changes: [{ kind: 'site', text: 'x', reports: [0] }] }],
    ['clé inconnue', { ...entry, auteur: 'x' }],
  ])('refuse : %s', (_, value) => {
    expect(JournalEntrySchema.safeParse(value).success).toBe(false);
  });
});
