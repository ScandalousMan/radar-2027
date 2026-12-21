// JOURNAL (spec 012, data-model § 5) : une entrée de journal par version publiée, et elle seule,
// en ordre croissant, datée du `publishedAt` de la version.
import { violation, type Rule } from './types';

export const JOURNAL: Rule = {
  code: 'JOURNAL',
  run: ({ corpus, published }) => {
    if (!corpus.journal || !published) return [];
    const fault = (version: number, message: string) => violation('JOURNAL', 'version', String(version), message);
    const dates = new Map(published.registry.versions.map((v) => [v.number, v.publishedAt]));
    const seen = new Set<number>();
    const out = [];
    let previous = 0;
    for (const { version, date } of corpus.journal) {
      const publishedAt = dates.get(version);
      if (seen.has(version)) out.push(fault(version, 'version en double dans journal.yaml'));
      else if (version < previous) out.push(fault(version, 'entrées à ranger par version croissante'));
      if (publishedAt === undefined) out.push(fault(version, 'entrée pour une version non publiée'));
      else if (publishedAt !== date) out.push(fault(version, `date ${date} différente de la publication (${publishedAt})`));
      seen.add(version);
      previous = Math.max(previous, version);
    }
    for (const version of dates.keys()) if (!seen.has(version)) out.push(fault(version, 'version publiée sans entrée dans journal.yaml'));
    return out;
  },
};
