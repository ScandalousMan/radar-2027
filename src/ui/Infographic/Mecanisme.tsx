import { Fragment } from 'react';
import { Illustration } from '../Illustration';
import { BigFigure, type SceneOf } from './figures';

/** Qui paie, qui décide, qui reçoit : les étapes dans l'ordre, l'une sous l'autre sur téléphone. */
export function Mecanisme({ scene }: { scene: SceneOf<'mecanisme'> }) {
  return (
    <div className="flex flex-col gap-2 @lg:flex-row @lg:items-start">
      {scene.steps.map((step, i) => (
        <Fragment key={step.text}>
          {i > 0 ? (
            <svg viewBox="0 0 26 26" className="ml-3.5 size-5 shrink-0 rotate-90 @lg:mt-5 @lg:ml-0 @lg:rotate-0">
              <path d="M3 13h18m-7-7l7 7-7 7" className="fill-none stroke-fg" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
          <div data-step className="flex min-w-0 items-center gap-3 @lg:flex-1 @lg:flex-col @lg:text-center">
            <Illustration name={step.object} className="size-12 @lg:size-16" />
            <div className="min-w-0">
              {step.value ? <BigFigure measure={step.value} /> : null}
              <p className="text-sm leading-tight break-words">{step.text}</p>
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  );
}
