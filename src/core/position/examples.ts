// Exemple chiffré de position (015, principe III) : fixture partagée entre les tests et la page
// Méthodologie, dont les valeurs publiées sont celles que le code reproduit.
import type { BankVersion } from '../bank';
import { examplePositionBank, selectionOf } from '../bank/fixtures';
import { ratio } from '../ratio';
import type { Selection } from '../selection';
import type { ResultState } from '../types';
import type { CandidateThemePosition, GapCause, SideOf, ThemePosition } from './position';

export type PositionExample = {
  readonly title: string;
  readonly bank: BankVersion;
  readonly selection: Selection;
  readonly state: ResultState;
  /** Valeurs attendues sur le sujet unique, pour le répondant et le candidat unique `cand`. */
  readonly expected: {
    readonly respondent: Omit<ThemePosition, 'themeIndex'>;
    readonly candidate: Omit<CandidateThemePosition, 'themeIndex'>;
    readonly respondentSide: SideOf;
    readonly candidateSide: SideOf;
    readonly agreementPercent: number;
    readonly gapCause: GapCause | null;
  };
};

const bank = examplePositionBank();

/**
 * Réponses +2, −2, −1, +2 ; q2 est de polarité `-` ; candidat à +1, +1, +1, inconnue.
 * Répondant : (1 + 1 − 1/2 + 1) / 4 = 5/8. Candidat : (1/2 − 1/2 + 1/2) / 3 = 1/6, face à 1/2 pour le
 * répondant sur ces trois questions. Proximité 5/6, accord 1/2 : les réponses opposées se compensent.
 */
export const EXAMPLE_POSITION: PositionExample = {
  title: 'Exemple de position',
  bank,
  selection: selectionOf(bank, ['q1', 'q2', 'q3', 'q4'], 'full', [0]),
  state: { bankVersion: 1, mode: 'full', priorities: ['economie'], answers: [2, -2, -1, 2] },
  expected: {
    respondent: { count: 4, value: ratio(5, 8) },
    candidate: { count: 3, value: ratio(1, 6), respondentCommon: ratio(1, 2), opposed: true },
    respondentSide: { degree: 'clearly', pole: 'positive' },
    candidateSide: { degree: 'between' },
    agreementPercent: 50,
    gapCause: 'opposed-answers',
  },
};
