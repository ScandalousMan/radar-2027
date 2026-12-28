// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { PUB_BUDGET } from './PUB-BUDGET';
import { ids, minimalContext } from './testing';

describe('PUB-BUDGET', () => {
  it('fichiers sous budget, puis budget minuscule', () => {
    const ctx = minimalContext();
    ctx.published = {
      registry: { current: 0, versions: [] },
      current: null,
      files: new Map([
        ['versions.json', { bytes: 30, hash: '' }],
        ['versions/1/main.json', { bytes: 120_000, hash: '' }],
        ['versions/1/candidates/dupont.json', { bytes: 160_000, hash: '' }],
      ]),
    };
    expect(ids(PUB_BUDGET, ctx)).toEqual(['versions/1/candidates/dupont.json']);
    ctx.thresholds = { ...ctx.thresholds, mainBudgetBytes: 10 };
    expect(ids(PUB_BUDGET, ctx)).toEqual(['versions/1/main.json', 'versions/1/candidates/dupont.json']);
  });

  it.each([['glossary.json', 40_960], ['explanations.json', 61_440]])('%s : au plus %d octets (009, 018)', (file, limit) => {
    const ctx = minimalContext();
    ctx.published = { registry: { current: 0, versions: [] }, current: null, files: new Map([[file, { bytes: limit, hash: '' }]]) };
    expect(ids(PUB_BUDGET, ctx)).toEqual([]);
    ctx.published.files.set(file, { bytes: limit + 1, hash: '' });
    expect(ids(PUB_BUDGET, ctx)).toEqual([file]);
  });
});
