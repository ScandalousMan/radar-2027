// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { EXEM_QUESTION } from './EXEM-QUESTION';
import { FR_009 } from './FR-009';
import { FR_010 } from './FR-010';
import { FR_011 } from './FR-011';
import { FR_012 } from './FR-012';
import { exemplarityContext, ids, minimalContext, questionsOf } from './testing';

const block = (ctx: ReturnType<typeof exemplarityContext>) => ctx.corpus.exemplarity.questions;

describe('EXEM-QUESTION', () => {
  it('fixture Exemplarité conforme ; muette sans Exemplarité', () => {
    expect(ids(EXEM_QUESTION, exemplarityContext())).toEqual([]);
    expect(ids(EXEM_QUESTION, minimalContext())).toEqual([]);
  });

  it('thème actif : au moins 6 questions actives ; thème en brouillon : pas de minimum', () => {
    const ctx = exemplarityContext();
    block(ctx)[5]!.status = 'draft';
    expect(ids(EXEM_QUESTION, ctx)).toEqual(['exemplarite']);
    ctx.corpus.exemplarity.themes[0]!.status = 'draft';
    expect(ids(EXEM_QUESTION, ctx)).toEqual([]);
  });

  it('deux thèmes, autre thème, critère vide ou absent, principe absent', () => {
    const cases: ((q: ReturnType<typeof block>[number]) => void)[] = [
      (q) => (q.themes = ['exemplarite', 'sante']),
      (q) => (q.themes = ['sante']),
      (q) => delete q.criterion,
      (q) => (q.criterion!.categories = []),
      (q) => (q.criterion!.domains = []),
      (q) => delete q.principle,
      (q) => (q.principle = ' '),
      (q) => (q.neutralityChecklist['no-loaded-term'] = false),
    ];
    for (const edit of cases) {
      const ctx = exemplarityContext();
      edit(block(ctx)[0]!);
      expect(ids(EXEM_QUESTION, ctx)).toEqual(['exemplarite-q01']);
      expect(ids(FR_009, ctx)).toEqual([]);
    }
  });

  it('polarités déséquilibrées sous polarityMin, y compris tant que tout est en brouillon', () => {
    const ctx = exemplarityContext();
    block(ctx)[1]!.polarity = '+';
    expect(ids(EXEM_QUESTION, ctx)).toEqual(['exemplarite']); // 4 / 2, soit 33 %
    for (const q of block(ctx)) q.status = 'draft';
    ctx.corpus.exemplarity.themes[0]!.status = 'draft';
    expect(ids(EXEM_QUESTION, ctx)).toEqual(['exemplarite']);
    block(ctx)[1]!.polarity = '-';
    expect(ids(EXEM_QUESTION, ctx)).toEqual([]);
  });

  it('question politique rattachée au thème exemplarite', () => {
    const ctx = exemplarityContext();
    questionsOf(ctx, 'sante')[0]!.themes = ['sante', 'exemplarite'];
    expect(ids(EXEM_QUESTION, ctx)).toEqual(['sante-q01']);
  });
});

describe('règles communes appliquées aux questions d’Exemplarité', () => {
  it('FR-009 : longueur et double négation ; FR-010 : relecture par une autre personne', () => {
    const ctx = exemplarityContext();
    block(ctx)[0]!.text = 'É'.repeat(201);
    block(ctx)[1]!.text = 'Un élu ne doit pas rester sans contrôle.';
    expect(ids(FR_009, ctx)).toEqual(['exemplarite-q01', 'exemplarite-q02']);
    block(ctx)[2]!.reviewer = 'adrien';
    expect(ids(FR_010, ctx)).toEqual(['exemplarite-q03']);
  });

  it('FR-011 : texte publié figé', () => {
    const ctx = exemplarityContext();
    const questions = block(ctx).map((q) => ({ id: q.id, text: q.text }));
    ctx.published = { registry: { current: 8, versions: [] }, current: { version: 8, questions: [], exemplarity: { questions } } as never, files: new Map() };
    expect(ids(FR_011, ctx)).toEqual([]);
    block(ctx)[0]!.text = 'Un tout autre énoncé fictif.';
    expect(ids(FR_011, ctx)).toEqual(['exemplarite-q01']);
  });

  it('FR-012 et les calculs politiques ignorent le thème', () => {
    const ctx = exemplarityContext();
    expect(ids(FR_012, ctx)).toEqual([]);
    expect(ctx.corpus.themes.map((t) => t.id)).toEqual(['economie', 'sante', 'environnement']);
    expect(ctx.corpus.questions.has('exemplarite')).toBe(false);
  });
});
