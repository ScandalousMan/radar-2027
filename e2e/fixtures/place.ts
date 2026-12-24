// Valeurs attendues des vues croisées (015, US2), calculées par le cœur avec la seule version du lien.
import type { Locator } from '@playwright/test';
import { candidatePositions, closestTo, gapCauseOf, respondentPositions, sideOf } from '../../src/core/position/position';
import { toNumber, type Ratio } from '../../src/core/ratio';
import type { ResultState } from '../../src/core/types';
import { bankOf, expectedBoard, msg } from './published';

/** Répondant et candidats sur les sujets `keys` ; à un sujet, les classés seulement. */
function crossed(state: ResultState, keys: readonly string[]) {
  const bank = bankOf(state.bankVersion);
  const board = expectedBoard(state);
  const indices = keys.map((key) => bank.themes.findIndex((t) => t.id === key));
  const respondent = respondentPositions(bank, board.ranked[0]!.questions);
  const candidates = [...board.ranked, ...(keys.length > 1 ? board.insufficient : [])].map((score) => {
    const positions = candidatePositions(bank, score.questions);
    return { score, values: indices.map((i) => positions[i]!.value) };
  });
  const placed = candidates.flatMap(({ score, values }) => (values.every((v) => v !== null) ? [{ id: score.candidate.id, values: values as Ratio[] }] : []));
  return { bank, indices, respondent: indices.map((i) => respondent[i]!.value!), candidates, placed };
}

export function expectedAt(state: ResultState, keys: readonly string[]): Record<string, number[]> {
  return Object.fromEntries(crossed(state, keys).placed.map(({ id, values }) => [id, values.map(toNumber)]));
}

export const respondentAt = (state: ResultState, keys: readonly string[]) => crossed(state, keys).respondent.map(toNumber);

export function closestIds(state: ResultState, keys: readonly string[]): string[] {
  const { respondent, placed } = crossed(state, keys);
  return closestTo(respondent, placed.map((p) => p.values)).map((i) => placed[i]!.id);
}

/** Lignes du tableau : personne, puis une case par sujet. */
export function expectedRows(state: ResultState, keys: readonly string[]): string[][] {
  const { bank, indices, respondent, candidates } = crossed(state, keys);
  const closest = closestIds(state, keys);
  const side = (value: Ratio | null, theme: number) => {
    if (!value) return msg('ui.positionTable.unknown');
    const s = sideOf(value);
    return s.degree === 'between' ? msg('ui.place.side.between') : msg(`ui.place.side.${s.degree}`, { term: bank.themes[theme]!.axis[s.pole] });
  };
  return [
    [msg('ui.positionTable.you'), ...respondent.map((v, k) => side(v, indices[k]!))],
    ...candidates.map(({ score, values }) => {
      const ranked = score.status === 'ranked';
      const notes = [ranked ? null : msg('ui.positionTable.unranked'), closest.includes(score.candidate.id) ? msg('ui.positionTable.closest') : null].filter((n) => n !== null);
      return [
        [ranked ? `${score.rank}. ${score.candidate.name}` : score.candidate.name, ...notes].join(' · '),
        ...values.map((value, k) => {
          const theme = score.themes.find((t) => t.kind === 'theme' && t.themeId === keys[k]);
          const percent = theme?.score?.percent;
          return `${side(value, indices[k]!)}${percent === undefined ? msg('ui.positionTable.noAgreement') : msg('ui.positionTable.agreement', { percent: `${percent} %` })}`;
        }),
      ];
    }),
  ];
}

/** Lignes lues dans la page, même tableau replié ou remplacé par les blocs. */
export function positionRows(section: Locator): Promise<string[][]> {
  return section.locator('tr[data-position-row]').evaluateAll((rows) => rows.map((r) => [...r.children].map((c) => c.textContent!.replace(/\s/g, ' '))));
}

/** Fiche attendue (US3) : sujet, positions du répondant et du candidat, accord, cause d'écart. */
export function expectedSheet(state: ResultState, id: string, keys: readonly string[]) {
  const bank = bankOf(state.bankVersion);
  const board = expectedBoard(state);
  const score = [...board.ranked, ...board.insufficient].find((s) => s.candidate.id === id)!;
  const respondent = respondentPositions(bank, score.questions);
  const positions = candidatePositions(bank, score.questions);
  const at = (value: Ratio | null) => (value ? String(toNumber(value)) : null);
  return {
    name: score.candidate.name,
    rows: keys.map((key) => {
      const i = bank.themes.findIndex((t) => t.id === key);
      const theme = score.themes.find((t) => t.kind === 'theme' && t.themeId === key);
      const agreement = theme?.score ?? null;
      return {
        key,
        you: at(respondent[i]!.value),
        candidate: at(positions[i]!.value),
        agreement: agreement ? msg('ui.place.sheet.agreement', { percent: `${agreement.percent} %` }) : msg('ui.place.sheet.noAgreement'),
        gap: gapCauseOf(respondent[i]!, positions[i]!, agreement),
      };
    }),
  };
}

/** Fiche lue dans la page. */
export function sheetOf(section: Locator) {
  return section.getByRole('dialog').evaluate((dialog) => ({
    name: dialog.querySelector('h3')!.textContent!,
    rows: [...dialog.querySelectorAll('[data-sheet-row]')].map((r) => {
      const read = (name: string) => r.querySelector(`[${name}]`)?.getAttribute(name) ?? null;
      return { key: r.getAttribute('data-sheet-row')!, you: read('data-sheet-you'), candidate: read('data-sheet-candidate'), agreement: r.querySelector('[data-sheet-agreement]')!.textContent!.replace(/\s/g, ' '), gap: read('data-sheet-gap') };
    }),
  }));
}
