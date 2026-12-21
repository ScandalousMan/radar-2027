import { useFormatter, useTranslations } from 'next-intl';
import { EX_CATEGORIES, EXEMPLARITY_EXAMPLES, strengthOf } from '@/core';

const LIKERT = { [-2]: 'stronglyDisagree', [-1]: 'disagree', 0: 'neutral', 1: 'agree', 2: 'stronglyAgree' } as const;

/**
 * Règles de l'Exemplarité (011, FR-022) : catégories, sources, retrait, présomption d'innocence et
 * rapprochement par critère, avec les exemples fictifs du cœur. Affichée seulement si la version
 * courante porte le bloc.
 */
export function ExemplarityRules() {
  const t = useTranslations('methodology.exemplarity');
  const tPanel = useTranslations('ui.exemplarityPanel');
  const tLikert = useTranslations('ui.likert');
  const format = useFormatter();
  return (
    <section aria-labelledby="exemplarite-titre" id="exemplarite" className="flex flex-col gap-4">
      <h2 id="exemplarite-titre" className="text-2xl font-semibold tracking-tight">
        {t('title')}
      </h2>
      <p>{t('intro')}</p>
      <h3 className="text-lg font-semibold">{t('categoriesTitle')}</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {EX_CATEGORIES.map((category) => (
          <li key={category}>{t(`categories.${category}`, { label: tPanel(`category.${category}`), strength: tPanel(`strength.${strengthOf({ category })}`) })}</li>
        ))}
      </ul>
      <p>{t('presumption')}</p>
      <h3 className="text-lg font-semibold">{t('sourcesTitle')}</h3>
      <p>{t('sources')}</p>
      <p>{t('refused')}</p>
      <p>{t('sameRule')}</p>
      <h3 className="text-lg font-semibold">{t('removalTitle')}</h3>
      <p>{t('removal')}</p>
      <h3 className="text-lg font-semibold">{t('criteriaTitle')}</h3>
      <p>{t('criteria')}</p>
      <h3 className="text-lg font-semibold">{t('examplesTitle')}</h3>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        {EXEMPLARITY_EXAMPLES.map((example) => (
          <li key={example.id}>
            {t('example', {
              polarity: example.question.polarity === '+' ? 'plus' : 'minus',
              principle: example.question.principle,
              answer: typeof example.answer === 'number' ? tLikert(LIKERT[example.answer]) : tLikert('skip'),
              outcome:
                example.intensity === null
                  ? t('exampleNone')
                  : t('exampleRequirement', { intensity: String(example.intensity), matches: format.list(example.candidates.map((c) => t('exampleMatch', { name: c.name, count: c.matched.length })), { type: 'unit', style: 'narrow' }) }),
            })}
          </li>
        ))}
      </ul>
    </section>
  );
}
