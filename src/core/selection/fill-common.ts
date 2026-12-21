// Liste commune du mode court (règles de sélection 4, spec 013) : `perTheme` questions par thème, les
// mêmes pour tous. Une question n'est prise que pour son thème principal (le premier), les mieux
// couvertes d'abord (`byCoverage`), jamais deux du même enjeu. Un thème sans assez d'enjeux libres en
// reçoit moins, sans report sur les autres. Pur et déterministe ; ne lit pas les sujets prioritaires.
import type { BankVersion } from '../bank';
import { byCoverage, type Picked } from './fill';

export function fillCommon(bank: BankVersion, perTheme: number): readonly Picked[] {
  const sorted = [...bank.questions].sort(byCoverage);
  const used = new Set<string>();
  const picked: Picked[] = [];
  for (const theme of bank.themes) {
    let count = 0;
    for (const question of sorted) {
      if (count >= perTheme) break;
      const subject = question.subject ?? question.id;
      if (question.themeIndices[0] !== theme.index || used.has(subject)) continue;
      used.add(subject);
      picked.push({ question, anchorThemeIndex: theme.index, pass: 1 });
      count++;
    }
  }
  return picked;
}
