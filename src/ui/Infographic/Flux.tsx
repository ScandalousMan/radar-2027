import { Illustration } from '../Illustration';
import { BigFigure, type SceneOf } from './figures';
import { FLOW, flowGeometry } from './geometry';

const ROW = ['bg-illus-1-soft', 'bg-illus-2-soft', 'bg-illus-3-soft', 'bg-surface'];
const RIBBON = ['fill-illus-1', 'fill-illus-2', 'fill-illus-3', 'fill-illus-4'];
const rem = (n: number) => `${n / 16}rem`;

/** D'où cela vient, où cela va : l'épaisseur de chaque ruban suit sa valeur. */
export function Flux({ scene }: { scene: SceneOf<'flux'> }) {
  const { height, ribbons } = flowGeometry(scene.origins.map((o) => o.value.value));
  return (
    <div className="grid grid-cols-12">
      <ul className="col-span-6 flex flex-col" style={{ gap: rem(FLOW.gap) }}>
        {scene.origins.map((o, i) => (
          <li key={o.label} className={`flex flex-col justify-center rounded-l-md px-2 ${ROW[i]}`} style={{ height: rem(ribbons[i]!.rowHeight) }}>
            <span className="flex items-center gap-1.5">
              <Illustration name={o.object} className="size-8 @sm:size-12" />
              <BigFigure measure={o.value} />
            </span>
            <span className="text-sm leading-tight break-words hyphens-auto">{o.label}</span>
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="col-span-2 block w-full" style={{ height: rem(height) }}>
        {ribbons.map(({ thickness: h, from: a, to: b }, i) => (
          <path key={scene.origins[i]!.label} data-thickness={h} d={`M0 ${a}C50 ${a} 50 ${b} 100 ${b}V${b + h}C50 ${b + h} 50 ${a + h} 0 ${a + h}Z`} className={RIBBON[i]} />
        ))}
      </svg>
      <div className="col-span-4 flex flex-col items-center justify-center gap-1 pl-1 text-center">
        <Illustration name={scene.arrival.object} className="size-16 @sm:size-24" />
        <BigFigure measure={scene.arrival.value} />
        <span className="max-w-full text-sm leading-tight break-words hyphens-auto">{scene.arrival.label}</span>
      </div>
    </div>
  );
}
