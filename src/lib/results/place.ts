// Projection de la section « place parmi les candidats » (015, data-model.md § 6). L'accord vient tel
// quel de `ThemeScore.percent`, les positions et le plus proche de `@/core` : aucune formule ici (principe III).
import { candidatePositions, closestTo, gapCauseOf, respondentPositions, sideOf, toNumber, type CandidateScore, type Ratio } from '@/core';
import { poleTermsOf } from './pole-terms';
import { MIN_RADAR_AXES, type CrossView, type PlaceCandidate, type PlacePosition, type PlaceSheetView, type PlaceView, type ReadyData, type ThemeKey } from './types';
import { isWithdrawn, themeLabel } from './view-model';

const positionOf = (value: Ratio | null): PlacePosition => (value ? { value, at: toNumber(value), side: sideOf(value) } : null);

/**
 * Mode complet seulement (FR-001). `null` aussi sans candidat classé, ou si aucun classé n'a trois
 * axes calculables : la section n'apparaît pas.
 */
export function placeView(data: ReadyData): PlaceView | null {
  if (data.state.mode !== 'full') return null;
  const axes = data.bank.themes.map((theme) => ({ key: theme.id, label: themeLabel(data, theme.index), priority: data.state.priorities.includes(theme.id) }));
  // Les réponses sont les mêmes dans tous les scores : n'importe lequel donne les positions du répondant.
  const anyScore = data.board.ranked[0];
  if (!anyScore) return null;
  const respondent = respondentPositions(data.bank, anyScore.questions);
  const project = (score: CandidateScore): PlaceCandidate => {
    const scores = new Map(score.themes.flatMap((t) => (t.kind === 'theme' ? [[t.themeId, t.score] as const] : [])));
    const positions = candidatePositions(data.bank, score.questions);
    const ranked = score.status === 'ranked';
    return {
      candidateId: score.candidate.id,
      name: score.candidate.name,
      withdrawn: isWithdrawn(data, score.candidate.id),
      rank: ranked ? score.rank : null,
      percent: ranked ? score.global!.percent : null,
      agreements: axes.map((axis) => scores.get(axis.key)?.percent ?? null),
      positions: positions.map((p) => positionOf(p.value)),
      gapCauses: positions.map((p, i) => gapCauseOf(respondent[i]!, p, scores.get(axes[i]!.key) ?? null)),
    };
  };
  const ranked = data.board.ranked.map(project);
  if (!ranked.some((c) => c.agreements.filter((a) => a !== null).length >= MIN_RADAR_AXES)) return null;
  return {
    axes,
    subjects: data.bank.themes.map((theme, i) => {
      const position = positionOf(respondent[i]!.value);
      return { ...axes[i]!, terms: poleTermsOf(theme), respondent: position, blocked: position ? null : 'respondent-unknown' };
    }),
    candidates: [...ranked, ...data.board.insufficient.map(project)],
    bestByAxis: axes.map((_, i) => {
      const best = Math.max(...ranked.map((c) => c.agreements[i] ?? -1));
      return best < 0 ? [] : ranked.filter((c) => c.agreements[i] === best).map((c) => c.candidateId);
    }),
  };
}

/**
 * Positions croisées sur un à trois sujets (data-model.md § 7). À un sujet, les classés seulement ; à
 * deux et trois, tous ceux dont les positions sont connues, donc candidats au plus proche (R5).
 */
export function crossView(view: PlaceView, subjects: readonly ThemeKey[]): CrossView {
  const indices = subjects.map((key) => view.subjects.findIndex((s) => s.key === key));
  const known = (positions: readonly PlacePosition[]) => {
    const picked = indices.flatMap((i) => positions[i] ?? []);
    return picked.length === indices.length ? picked : null;
  };
  const respondent = known(view.subjects.map((s) => s.respondent));
  if (indices.length === 0 || !respondent) throw new RangeError(`sujets non croisables : ${subjects.join(', ')}`);
  const candidates = view.candidates
    .filter((c) => subjects.length > 1 || c.rank !== null)
    .map((c) => ({ candidateId: c.candidateId, positions: known(c.positions) }));
  const placed = candidates.flatMap(({ candidateId, positions }) => (positions ? [{ candidateId, positions }] : []));
  const closest = closestTo(
    respondent.map((p) => p.value),
    placed.map((c) => c.positions.map((p) => p.value)),
  );
  return {
    subjects,
    respondent: respondent.map((p) => p.at),
    placed: placed.map(({ candidateId, positions }) => ({ candidateId, at: positions.map((p) => p.at) })),
    unknown: candidates.filter((c) => !c.positions).map((c) => c.candidateId),
    closest: closest.map((i) => placed[i]!.candidateId),
  };
}

/**
 * Fiche d'un candidat (data-model.md § 8) : les sujets choisis ; sinon le sujet du point activé, puis
 * les sujets clés, sans doublon. `axisKey` est ignoré dès qu'un sujet est choisi.
 */
export function placeSheet(view: PlaceView, candidateId: string, subjects: readonly ThemeKey[], axisKey: ThemeKey | null): PlaceSheetView {
  const found = view.candidates.find((c) => c.candidateId === candidateId);
  if (!found) throw new RangeError(`candidat inconnu : ${candidateId}`);
  const priorities = view.axes.filter((a) => a.priority).map((a) => a.key);
  const keys = subjects.length > 0 ? subjects : [...new Set([...(axisKey === null ? [] : [axisKey]), ...priorities])];
  const { name, withdrawn, rank, percent } = found;
  return {
    candidateId,
    name,
    withdrawn,
    rank,
    percent,
    rows: keys.map((key) => {
      const i = view.subjects.findIndex((s) => s.key === key);
      const subject = view.subjects[i];
      if (!subject) throw new RangeError(`sujet inconnu : ${key}`);
      const { label, priority, terms, respondent } = subject;
      return { key, label, priority, terms, respondent, candidate: found.positions[i]!, agreement: found.agreements[i]!, gapCause: found.gapCauses[i]! };
    }),
  };
}
