// Projection de la section « place parmi les candidats » (015, data-model.md § 6). L'accord vient tel
// quel de `ThemeScore.percent` : rien n'est recalculé ici (principe III).
import type { CandidateScore } from '@/core';
import { MIN_RADAR_AXES, type PlaceCandidate, type PlaceView, type ReadyData } from './types';
import { isWithdrawn, themeLabel } from './view-model';

/**
 * Mode complet seulement (FR-001). `null` aussi sans candidat classé, ou si aucun classé n'a trois
 * axes calculables : la section n'apparaît pas.
 */
export function placeView(data: ReadyData): PlaceView | null {
  if (data.state.mode !== 'full') return null;
  const axes = data.bank.themes.map((theme) => ({ key: theme.id, label: themeLabel(data, theme.index), priority: data.state.priorities.includes(theme.id) }));
  const project = (score: CandidateScore): PlaceCandidate => {
    const percents = new Map(score.themes.flatMap((t) => (t.kind === 'theme' ? [[t.themeId, t.score?.percent ?? null] as const] : [])));
    const ranked = score.status === 'ranked';
    return {
      candidateId: score.candidate.id,
      name: score.candidate.name,
      withdrawn: isWithdrawn(data, score.candidate.id),
      rank: ranked ? score.rank : null,
      percent: ranked ? score.global!.percent : null,
      agreements: axes.map((axis) => percents.get(axis.key) ?? null),
    };
  };
  const ranked = data.board.ranked.map(project);
  if (!ranked.some((c) => c.agreements.filter((a) => a !== null).length >= MIN_RADAR_AXES)) return null;
  return {
    axes,
    candidates: [...ranked, ...data.board.insufficient.map(project)],
    bestByAxis: axes.map((_, i) => {
      const best = Math.max(...ranked.map((c) => c.agreements[i] ?? -1));
      return best < 0 ? [] : ranked.filter((c) => c.agreements[i] === best).map((c) => c.candidateId);
    }),
  };
}
