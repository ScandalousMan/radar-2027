// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { minimalContext } from '../rules/testing';
import { annotationGaps, annotations } from './annotate';
import type { Scrutin } from './scrutins';

const scrutin = (votes: Scrutin['votes'], date = '2025-04-02'): Scrutin => ({ legislature: '17', number: 1234, date, title: 'l’amendement n° 12 (fictif).', dossier: null, whole: false, deletion: false, votes });
const vote = (sense: 'pour' | 'contre' | 'abstention' | 'non_votant', group = 'PO1', corrected = false) => ({ sense, group: { group, pour: 3, contre: 41, abstention: 1 }, corrected });

function ctx() {
  const c = minimalContext({ cache: false });
  const source = c.corpus.sources.get('dupont')!.find((s) => s.id === 'dupont-programme-2027')!;
  source.url = 'https://www.assemblee-nationale.fr/dyn/17/scrutins/1234';
  source.publishedAt = { date: '2025-04-02', precision: 'day' };
  return { corpus: c.corpus, source };
}

describe('data:votes annotate', () => {
  it('vote du seul candidat de la source : bloc complet, mise au point comprise', () => {
    const { corpus } = ctx();
    expect(annotations(corpus, [scrutin({ dupont: vote('contre', 'PO1', true) })])).toEqual([
      { file: 'dupont', source: 'dupont-programme-2027', vote: { candidate: 'dupont', object: 'l’amendement n° 12 (fictif).', sense: 'contre', corrected: true, group: 'PO1', split: { pour: 3, contre: 41, abstention: 1 } } },
    ]);
  });

  it('écarte : scrutin absent, candidat absent, non votant, groupe illisible, date différente', () => {
    const { corpus } = ctx();
    const reason = (s: Scrutin[]) => annotations(corpus, s).map((a) => ('skipped' in a ? a.skipped : 'écrit'));
    expect(reason([])).toEqual([expect.stringContaining('absent de l’archive')]);
    expect(reason([scrutin({ martin: vote('pour') })])).toEqual([expect.stringContaining('absent du scrutin')]);
    expect(reason([scrutin({ dupont: vote('non_votant') })])).toEqual([expect.stringContaining('non votant')]);
    expect(reason([scrutin({ dupont: vote('pour', 'PO0') })])).toEqual([expect.stringContaining('groupe illisible')]);
    expect(reason([scrutin({ dupont: vote('pour') }, '2025-04-03')])).toEqual([expect.stringContaining('scrutin du 2025-04-03')]);
  });

  it('écarts avec le corpus : absent, différent, présent sans appui', () => {
    const { corpus, source } = ctx();
    const list = annotations(corpus, [scrutin({ dupont: vote('pour') })]);
    expect(annotationGaps(corpus, list)).toEqual([expect.stringContaining('absent')]);
    source.vote = { ...(list[0] as { vote: NonNullable<typeof source.vote> }).vote };
    expect(annotationGaps(corpus, list)).toEqual([]);
    source.vote.sense = 'contre';
    expect(annotationGaps(corpus, list)).toEqual([expect.stringContaining('différent')]);
    expect(annotationGaps(corpus, annotations(corpus, []))).toEqual([expect.stringContaining('bloc vote présent')]);
  });
});
