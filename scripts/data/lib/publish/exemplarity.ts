// Construction du bloc d'Exemplarité publié (011 contracts/published-dataset.md). Absents du bloc : la
// force (dérivée par le cœur), les brouillons, les éléments clos, l'historique et la relecture.
import type { PublishedExElement, PublishedExemplarity } from '@/core/dataset';
import { elementSourceRefs, lastExemplaritySearch, publishableBlock, publishableElements } from '../exemplarity';
import { sourceIndex } from '../positions';
import type { Corpus, ExElement, Research } from '../schema';

function published(e: ExElement): PublishedExElement {
  return {
    id: e.id,
    category: e.category,
    ...(e.stage ? { stage: e.stage } : {}),
    domain: e.domain,
    qualification: e.qualification,
    court: e.court,
    date: { ...e.date },
    ...(e.sentence ? { sentence: e.sentence } : {}),
    ...(e.officialAnnouncement ? { officialAnnouncement: { by: e.officialAnnouncement.by, at: e.officialAnnouncement.at } } : {}),
    ...(e.support ? { support: { ...e.support, supported: { ...e.support.supported, date: { ...e.support.supported.date } } } } : {}),
    sources: e.sources.map((s) => ({ ...s })),
    verifiedAt: e.verifiedAt,
  };
}

/** Bloc à publier, ou `null` (règles 4) si le thème n'est pas actif avec assez de questions actives. */
export function buildExemplarity(corpus: Corpus, research: Research | undefined): PublishedExemplarity | null {
  const block = publishableBlock(corpus);
  if (!block) return null;
  const index = sourceIndex(corpus);
  const out: PublishedExemplarity = {
    label: block.theme.label,
    description: block.theme.description,
    questions: block.questions.map((q) => {
      if (!q.criterion || !q.principle) throw new Error(`${q.id} : critère ou principe manquant (règle EXEM-QUESTION)`);
      return { id: q.id, text: q.text, principle: q.principle, polarity: q.polarity, criterion: { categories: [...q.criterion.categories], domains: q.criterion.domains === 'all' ? 'all' : [...q.criterion.domains] } };
    }),
    elements: {},
    checkedAt: {},
    sources: {},
  };
  for (const c of corpus.candidates) {
    if (c.status !== 'declared') continue;
    const checkedAt = lastExemplaritySearch(research, c.id);
    if (checkedAt === null) throw new Error(`${c.id} : aucun journal d'Exemplarité terminé (contrôle EXEM-JOURNAL)`);
    out.checkedAt[c.id] = checkedAt;
    const elements = publishableElements(corpus, c.id);
    out.elements[c.id] = elements.map(published);
    for (const { source: id } of elements.flatMap(elementSourceRefs)) {
      const s = index.get(id);
      if (!s) throw new Error(`source inconnue : ${id} (règle REF-EXISTS)`);
      out.sources[id] ??= { url: s.url, title: s.title, publishedAt: { ...s.publishedAt }, accessedAt: s.accessedAt, ...(s.archiveUrl ? { archiveUrl: s.archiveUrl } : {}) };
    }
  }
  return out;
}
