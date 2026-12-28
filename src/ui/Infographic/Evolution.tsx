import { useTranslations } from 'next-intl';
import type { IllustrationName } from '@/core/dataset';
import { Illustration } from '../Illustration';
import { BigFigure, type Measure, type SceneOf } from './figures';

type Step = { year: number; label: string; value: Measure; object?: IllustrationName };

/** Depuis quand, vers quel objectif : une scène par date, l'objectif de la loi encadré. */
export function Evolution({ scene }: { scene: SceneOf<'evolution'> }) {
  const t = useTranslations('ui.infographic');
  const target = scene.legalTarget;
  const steps: Step[] = [...scene.dates, ...(target ? [{ ...target, object: scene.dates.at(-1)!.object }] : [])];
  return (
    <ol className="flex flex-col gap-2 @lg:flex-row @lg:items-stretch">
      {steps.map((step, i) => {
        const legal = i === scene.dates.length;
        return (
          <li
            key={`${step.year}-${step.label}`}
            data-legal={legal || undefined}
            className={`flex min-w-0 items-center gap-3 rounded-md border-2 p-2 @lg:flex-1 @lg:flex-col @lg:text-center ${legal ? 'border-accent' : 'border-transparent'}`}
          >
            <Illustration name={step.object!} className="size-12 @lg:size-16" />
            <div className="min-w-0 leading-tight">
              <p className="text-sm font-medium">{step.year}</p>
              {legal ? <p className="text-sm font-medium text-accent">{t('legalTarget')}</p> : null}
              <BigFigure measure={step.value} />
              <p className="text-sm leading-tight break-words">{step.label}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
