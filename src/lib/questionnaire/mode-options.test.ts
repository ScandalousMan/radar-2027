import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { bankFromDataset } from '@/core/bank/bank';
import type { MainDataset } from '@/core/dataset/types';
import { selectQuestions } from '@/core/selection';
import { modeOptions } from './mode-options';

const ROOT = process.cwd();
const json = <T,>(file: string) => JSON.parse(readFileSync(path.join(ROOT, file), 'utf8')) as T;

// La dernière version publiée est lue dans le registre : aucun nombre propre à une version ici.
const { current } = json<{ current: number }>('public/data/versions.json');
const reportFile = `data/reports/couverture-v${current}.json`;

describe('modeOptions', () => {
  it('SC-005 : égal au rapport de couverture pour chaque combinaison de trois sujets', { timeout: 60_000 }, () => {
    expect(existsSync(path.join(ROOT, reportFile)), `rapport absent : ${reportFile}`).toBe(true);
    const bank = bankFromDataset(json<MainDataset>(`public/data/versions/${current}/main.json`));
    const { ranked } = json<{ ranked: { byTriple: { priorities: string[]; short: number; full: number }[] } }>(reportFile);
    const n = bank.themes.length;
    expect(ranked.byTriple).toHaveLength((n * (n - 1) * (n - 2)) / 6);

    const actual = ranked.byTriple.map(({ priorities }) => {
      const selections = { short: selectQuestions(bank, 'short', priorities), full: selectQuestions(bank, 'full', priorities) };
      const [short, full] = modeOptions(bank, selections);
      expect([short!.mode, full!.mode]).toEqual(['short', 'full']);
      expect(short!.candidateCount).toBe(bank.candidates.length);
      expect(full!.questionCount).toBe(selections.full.items.length);
      return { priorities, short: short!.rankedCount, full: full!.rankedCount };
    });
    expect(actual).toEqual(ranked.byTriple);
  });
});
