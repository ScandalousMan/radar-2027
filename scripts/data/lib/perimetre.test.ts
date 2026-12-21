// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { declaredAt, lastArbitratedReview, openUncertain } from './perimetre';
import { exemplarityContext, minimalContext } from './rules/testing';
import type { PerimeterReview } from './schema';

const decision = (outcome: 'accepted' | 'rejected' | 'deferred') => ({ by: 'adrien', at: '2027-01-11', outcome, note: 'Note.' });
const review = (id: string, items: [string, 'accepted' | 'rejected' | 'deferred' | null][] = [], arbitrated = true): PerimeterReview => ({
  id,
  period: { from: '2026-11-08', to: id },
  author: 'claude',
  journal: `${id}-revue-perimetre`,
  items: items.map(([person, outcome]) => ({ person, kind: 'uncertain', at: id, source: 's', ...(outcome ? { decision: decision(outcome) } : {}) })),
  programmes: [],
  ...(arbitrated ? { arbitratedAt: id, arbitratedBy: 'adrien' } : {}),
});

describe('revues de périmètre', () => {
  it('chargement : fichier de la fixture, absent = liste vide', () => {
    expect(exemplarityContext().corpus.perimeterReviews.map((r) => [r.id, r.arbitratedAt])).toEqual([['2027-01-10', '2027-01-11']]);
    expect(minimalContext().corpus.perimeterReviews).toEqual([]);
  });

  it('lastArbitratedReview : la plus récente, sans les revues non arbitrées, quel que soit l’ordre', () => {
    expect(lastArbitratedReview([])).toBeNull();
    expect(lastArbitratedReview([review('2027-01-10', [], false)])).toBeNull();
    expect(lastArbitratedReview([review('2027-02-10'), review('2027-01-10'), review('2027-03-10', [], false)])?.id).toBe('2027-02-10');
  });

  it('declaredAt : statut à la date donnée', () => {
    const { corpus } = minimalContext();
    expect(declaredAt(corpus, '2026-09-11')).toEqual([]);
    expect(declaredAt(corpus, '2026-09-12')).toEqual(['dupont']);
    corpus.candidates[0]!.history.push({ status: 'withdrawn', at: '2026-12-01', source: 's', criterion: 'renoncement-public' });
    expect(declaredAt(corpus, '2026-11-30')).toEqual(['dupont', 'martin']);
    expect(declaredAt(corpus, '2026-12-01')).toEqual(['martin']);
  });

  it('openUncertain : reportés et jamais tranchés ensuite', () => {
    const reviews = [review('2027-02-10', [['b', 'accepted'], ['c', 'deferred'], ['d', null]]), review('2027-01-10', [['a', 'deferred'], ['b', 'deferred'], ['c', 'deferred']])];
    expect(openUncertain(reviews).map((o) => [o.item.person, o.review])).toEqual([['a', '2027-01-10'], ['c', '2027-02-10']]);
  });
});
