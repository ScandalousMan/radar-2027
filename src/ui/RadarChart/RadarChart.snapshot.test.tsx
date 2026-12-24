// Référence du radar publié avant la 015 (R11, SC-002) : le dessin ne change pas, seules les
// couleurs portées par les tokens le peuvent. Une différence ici est une régression, pas un
// instantané à mettre à jour.
import { expect, it } from 'vitest';
import type { Mode } from '@/core';
import { syntheticReady } from '@/lib/results/fixtures';
import { RANKING_RADAR_COUNT } from '@/lib/results/types';
import { radarView } from '@/lib/results/view-model';
import { renderWithIntl } from '@/lib/test-utils';
import { RadarChart } from './RadarChart';
import { stableHtml } from './snapshot-html';

it.each<Mode>(['full', 'short'])('radar des trois premiers, mode %s : HTML identique à la référence', async (mode) => {
  const data = syntheticReady(mode, (i) => ((i % 5) - 2) as -2 | -1 | 0 | 1 | 2);
  const ids = data.board.ranked.slice(0, RANKING_RADAR_COUNT).map((s) => s.candidate.id);
  expect(ids).toHaveLength(RANKING_RADAR_COUNT);
  const view = radarView(data, ids)!;
  const { container } = renderWithIntl(<RadarChart axes={view.axes} series={view.series} withTable />);
  await expect(stableHtml(container.innerHTML)).toMatchFileSnapshot(`./__snapshots__/radar-default.${mode}.html`);
});
