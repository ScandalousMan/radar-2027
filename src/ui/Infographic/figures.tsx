import { useFormatter } from 'next-intl';
import type { PublishedInfographic } from '@/core/dataset';

export type Scene = PublishedInfographic['scenes'][number];
export type SceneOf<F extends Scene['form']> = Extract<Scene, { form: F }>;
export type Measure = { value: number; unit: string };

/** « 1 an », « 5 ans » : seules les durées s'accordent ; les autres unités s'affichent telles quelles. */
function agree({ value, unit }: Measure): string {
  const singular = /^(an|année|semaine|jour)s$/.exec(unit)?.[1];
  return singular && Math.abs(value) < 2 ? singular : unit;
}

/** Valeur et unité dans une phrase : « 547,5 TWh ». */
export function useMeasureText(): (m: Measure) => string {
  const format = useFormatter();
  return (m) => `${format.number(m.value)}\u00a0${agree(m)}`;
}

/** Chiffre mis en grand dans une scène. Une unité longue passe à la ligne sans élargir la scène. */
export function BigFigure({ measure, className = '' }: { measure: Measure; className?: string }) {
  const format = useFormatter();
  const text = useMeasureText();
  if (measure.unit.length <= 2) return <span className={`text-2xl leading-tight font-semibold whitespace-nowrap ${className}`}>{text(measure)}</span>;
  return (
    <span className={`inline-block leading-tight font-semibold ${className}`}>
      <span className="text-2xl leading-tight whitespace-nowrap">{format.number(measure.value)}</span>{' '}
      <span className="text-sm">{agree(measure)}</span>
    </span>
  );
}
