// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EX_STAGES } from '@/core/dataset';
import { EXEM_STAGE } from './EXEM-STAGE';
import { elementOf, exemplarityContext, ids, minimalContext } from './testing';

describe('EXEM-STAGE', () => {
  it('fixture Exemplarité conforme ; muette sans Exemplarité', () => {
    expect(ids(EXEM_STAGE, exemplarityContext())).toEqual([]);
    expect(ids(EXEM_STAGE, minimalContext())).toEqual([]);
  });

  it('condamnation_definitive ⇔ stade condamnation_definitive, pour chaque stade', () => {
    for (const stage of EX_STAGES) {
      const ctx = exemplarityContext();
      elementOf(ctx, 1).stage = stage;
      elementOf(ctx, 2).stage = stage;
      expect(ids(EXEM_STAGE, ctx), stage).toEqual([stage === 'condamnation_definitive' ? 'candidat-a-exe-002' : 'candidat-a-exe-001']);
    }
  });

  it('stade absent', () => {
    const ctx = exemplarityContext();
    delete elementOf(ctx, 2).stage;
    expect(ids(EXEM_STAGE, ctx)).toEqual(['candidat-a-exe-002']);
  });

  it('soutien_condamne avec un stade ou sans support ; support sur une autre catégorie', () => {
    const staged = exemplarityContext();
    elementOf(staged, 3).stage = 'renvoi';
    expect(ids(EXEM_STAGE, staged)).toEqual(['candidat-a-exe-003']);
    const bare = exemplarityContext();
    const { support } = elementOf(bare, 3);
    delete elementOf(bare, 3).support;
    elementOf(bare, 1).support = support;
    expect(ids(EXEM_STAGE, bare)).toEqual(['candidat-a-exe-001', 'candidat-a-exe-003']);
  });

  it('issue sur une condamnation définitive refusée, admise sur une procédure', () => {
    const ctx = exemplarityContext();
    elementOf(ctx, 1).outcome = 'infirmation';
    elementOf(ctx, 2).outcome = 'classement';
    expect(ids(EXEM_STAGE, ctx)).toEqual(['candidat-a-exe-001']);
  });
});
