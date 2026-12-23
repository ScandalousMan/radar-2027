// Positions par sujet (015, FR-012, FR-015, FR-019, FR-020 ; research.md R4).
// Une position est la place d'une personne entre les deux pôles d'un sujet, à ne pas confondre avec
// l'accord (003). Tout est exact : sommes entières, `Ratio`, aucune décision sur un flottant.
import type { BankQuestion, BankVersion } from '../bank';
import type { ScaleValue } from '../dataset';
import { add, cmp, mul, ONE, ratio, sub, ZERO, type Ratio } from '../ratio';
import type { QuestionScore, Score } from '../score';
import { MIN_THEME_QUESTIONS } from '../types';

export type ThemePosition = {
  readonly themeIndex: number;
  /** Questions utilisées. */
  readonly count: number;
  /** Dans [−1, +1], +1 étant le pôle `positive` ; `null` sous `MIN_THEME_QUESTIONS` questions. */
  readonly value: Ratio | null;
};

export type CandidateThemePosition = ThemePosition & {
  /** Position du répondant sur les mêmes questions que celle du candidat. */
  readonly respondentCommon: Ratio | null;
  /** Sur ces questions, les écarts répondant − candidat vont dans les deux sens. */
  readonly opposed: boolean;
};

/** Cause d'une proximité des positions bien supérieure à l'accord (FR-019). */
export type GapCause = 'opposed-answers' | 'secondary-questions' | 'unknown-positions';

export type SideOf = { readonly degree: 'between' } | { readonly degree: 'rather' | 'clearly'; readonly pole: 'negative' | 'positive' };

/** Écart proximité − accord au-delà duquel une cause est donnée, en points de pourcentage, strict. */
export const AGREEMENT_GAP = 20;
/** « Entre les deux » jusqu'à ce pourcentage de la distance entre le milieu et un pôle, inclusif. */
export const BETWEEN_MAX = 20;
/** « Plutôt » jusqu'à ce pourcentage, inclusif ; « nettement » au-delà. */
export const RATHER_MAX = 60;

const GAP = ratio(AGREEMENT_GAP, 100);
const BETWEEN = ratio(BETWEEN_MAX, 100);
const RATHER = ratio(RATHER_MAX, 100);
const HALF = ratio(1, 2);

function abs(x: Ratio): Ratio {
  return x.num < 0n ? sub(ZERO, x) : x;
}

function questionOf(bank: BankVersion, id: string): BankQuestion {
  const question = bank.questionById.get(id);
  if (!question) throw new RangeError(`question absente de la banque : ${id}`);
  return question;
}

/** Valeur orientée vers le pôle `positive`, en demi-unités (−2 … +2). */
function oriented(question: BankQuestion, value: ScaleValue): number {
  return question.polarity === '+' ? value : -value;
}

/** Moyenne des contributions `polarité × valeur / 2`, à partir de leur somme en demi-unités. */
function positionOf(sum: number, count: number): Ratio | null {
  return count >= MIN_THEME_QUESTIONS ? ratio(sum, 2 * count) : null;
}

/** Position du répondant, une entrée par thème en ordre canonique ; seul le thème principal compte (FR-012). */
export function respondentPositions(bank: BankVersion, questions: readonly QuestionScore[]): readonly ThemePosition[] {
  const acc = bank.themes.map(() => ({ count: 0, sum: 0 }));
  for (const q of questions) {
    const question = questionOf(bank, q.questionId);
    if (typeof q.answer !== 'number') continue;
    const a = acc[question.themeIndices[0]!]!;
    a.count++;
    a.sum += oriented(question, q.answer);
  }
  return acc.map(({ count, sum }, themeIndex) => ({ themeIndex, count, value: positionOf(sum, count) }));
}

/** Position d'un candidat, sur les seules questions répondues où la sienne est connue (FR-012). */
export function candidatePositions(bank: BankVersion, questions: readonly QuestionScore[]): readonly CandidateThemePosition[] {
  const acc = bank.themes.map(() => ({ count: 0, candidate: 0, respondent: 0, above: false, below: false }));
  for (const q of questions) {
    const question = questionOf(bank, q.questionId);
    if (typeof q.answer !== 'number' || q.candidatePosition === null) continue;
    const a = acc[question.themeIndices[0]!]!;
    const respondent = oriented(question, q.answer);
    const candidate = oriented(question, q.candidatePosition[0]);
    a.count++;
    a.respondent += respondent;
    a.candidate += candidate;
    if (respondent > candidate) a.above = true;
    if (respondent < candidate) a.below = true;
  }
  return acc.map((a, themeIndex) => ({
    themeIndex,
    count: a.count,
    value: positionOf(a.candidate, a.count),
    respondentCommon: positionOf(a.respondent, a.count),
    opposed: a.above && a.below,
  }));
}

/** Carré de la distance euclidienne, à poids égal ; suffit pour comparer. */
function squaredDistance(a: readonly Ratio[], b: readonly Ratio[]): Ratio {
  if (a.length !== b.length) throw new RangeError(`dimensions différentes : ${a.length} et ${b.length}`);
  let sum = ZERO;
  a.forEach((x, i) => {
    const d = sub(x, b[i]!);
    sum = add(sum, mul(d, d));
  });
  return sum;
}

/** Indices des points les plus proches de `from`, ex æquo compris ; `[]` si `points` est vide (FR-015). */
export function closestTo(from: readonly Ratio[], points: readonly (readonly Ratio[])[]): readonly number[] {
  let best: Ratio | null = null;
  let closest: number[] = [];
  points.forEach((point, i) => {
    const d = squaredDistance(from, point);
    const order = best === null ? -1 : cmp(d, best);
    if (order < 0) {
      best = d;
      closest = [i];
    } else if (order === 0) closest.push(i);
  });
  return closest;
}

/** Proximité de deux positions : 1 si elles sont identiques, 0 aux deux pôles opposés. */
function proximity(a: Ratio, b: Ratio): Ratio {
  return sub(ONE, mul(abs(sub(a, b)), HALF));
}

/**
 * Cause d'une proximité supérieure de plus de `AGREEMENT_GAP` points à l'accord, sinon `null` (FR-019).
 * Les questions communes d'abord, puis les deux positions affichées.
 */
export function gapCauseOf(respondent: ThemePosition, candidate: CandidateThemePosition, agreement: Score | null): GapCause | null {
  if (respondent.themeIndex !== candidate.themeIndex) throw new RangeError(`sujets différents : ${respondent.themeIndex} et ${candidate.themeIndex}`);
  if (!respondent.value || !candidate.value || !candidate.respondentCommon || !agreement) return null;
  // `Score.ratio` est signé, dans [−1, +1] : ramené à une proportion avant la comparaison.
  const proportion = mul(add(agreement.ratio, ONE), HALF);
  const candidateValue = candidate.value;
  const exceeds = (value: Ratio) => cmp(sub(proximity(value, candidateValue), proportion), GAP) > 0;
  if (exceeds(candidate.respondentCommon)) return candidate.opposed ? 'opposed-answers' : 'secondary-questions';
  return exceeds(respondent.value) ? 'unknown-positions' : null;
}

/** Côté d'une position et son degré (FR-020) ; les interfaces les traduisent. */
export function sideOf(value: Ratio): SideOf {
  const distance = abs(value);
  if (cmp(distance, BETWEEN) <= 0) return { degree: 'between' };
  return { degree: cmp(distance, RATHER) <= 0 ? 'rather' : 'clearly', pole: value.num < 0n ? 'negative' : 'positive' };
}
