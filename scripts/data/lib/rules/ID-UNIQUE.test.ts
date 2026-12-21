// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ID_UNIQUE } from './ID-UNIQUE';
import { elementOf, exemplarityContext, ids, minimalContext, questionsOf } from './testing';

describe('ID-UNIQUE', () => {
  it('élément et question d’Exemplarité en double (011)', () => {
    const ctx = exemplarityContext();
    expect(ids(ID_UNIQUE, ctx)).toEqual([]);
    elementOf(ctx, 5).id = 'candidat-a-exe-004';
    ctx.corpus.exemplarity.questions[0]!.id = 'economie-q01';
    expect(ids(ID_UNIQUE, ctx).sort()).toEqual(['candidat-a-exe-004', 'economie-q01']);
  });
  it('fixture minimale conforme', () => expect(ids(ID_UNIQUE, minimalContext())).toEqual([]));
  it('question dupliquée entre deux fichiers', () => {
    const ctx = minimalContext();
    questionsOf(ctx, 'sante').push({ ...questionsOf(ctx, 'economie')[0]! });
    expect(ids(ID_UNIQUE, ctx)).toEqual(['economie-q01']);
  });
  it('critère de gouvernance dupliqué', () => {
    const ctx = minimalContext();
    ctx.corpus.governance!.inclusionCriteria.push({ ...ctx.corpus.governance!.inclusionCriteria[0]! });
    expect(ids(ID_UNIQUE, ctx)).toEqual(['declaration-publique-personnelle']);
  });
});
