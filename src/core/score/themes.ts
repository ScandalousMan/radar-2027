// Scores de thème (FR-003, FR-004, FR-013).
// Chaque question compte dans chacun de ses thèmes ; un thème est indéfini sous 2 questions
// exploitables. En mode court, les thèmes non prioritaires forment un pseudo-thème `others`
// où chaque question n'est comptée qu'une fois ; `subjectScores` donne le détail de tous les sujets.
import type { BankVersion } from '../bank';
import { mean, type Ratio } from '../ratio';
import type { Selection } from '../selection';
import { MIN_THEME_QUESTIONS, type Mode } from '../types';
import { signedScore } from './concordance';
import type { QuestionScore, Score, SubjectScore, ThemeScore } from './types';

function scoreOf(values: readonly Ratio[]): Score | null {
  return values.length >= MIN_THEME_QUESTIONS ? signedScore(mean(values)) : null;
}

/** Un score par sujet de la banque, en ordre habituel, quel que soit le mode (017, FR-005). */
export function subjectScores(bank: BankVersion, priority: ReadonlySet<number>, questions: readonly QuestionScore[]): readonly SubjectScore[] {
  const byTheme: Ratio[][] = bank.themes.map(() => []);
  for (const q of questions) {
    if (!('concordance' in q)) continue;
    const question = bank.questionById.get(q.questionId);
    if (!question) throw new RangeError(`question absente de la banque : ${q.questionId}`);
    for (const t of question.themeIndices) byTheme[t]!.push(q.concordance);
  }
  return bank.themes.map((theme) => {
    const values = byTheme[theme.index]!;
    return { themeIndex: theme.index, themeId: theme.id, priority: priority.has(theme.index), count: values.length, score: scoreOf(values) };
  });
}

export function themeScores(
  bank: BankVersion,
  selection: Selection,
  mode: Mode,
  priority: ReadonlySet<number>,
  perQuestion: readonly QuestionScore[],
): readonly ThemeScore[] {
  const lines = subjectScores(bank, priority, perQuestion).map((s): Extract<ThemeScore, { kind: 'theme' }> => ({ kind: 'theme', ...s }));
  if (mode === 'full') return lines;

  const others: Ratio[] = [];
  perQuestion.forEach((qs, i) => {
    if ('concordance' in qs && selection.items[i]!.question.themeIndices.some((t) => !priority.has(t))) others.push(qs.concordance);
  });
  return [...lines.filter((l) => l.priority), { kind: 'others', count: others.length, score: scoreOf(others) }];
}
