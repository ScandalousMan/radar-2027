import { useTranslations } from 'next-intl';
import { Illustration } from '../Illustration';
import { BigFigure, type SceneOf, useMeasureText } from './figures';
import { objectParts } from './geometry';

/** Un écart de grandeur : autant d'objets que la valeur en contient, le dernier coupé à sa part. */
export function Quantites({ scene }: { scene: SceneOf<'quantites'> }) {
  const t = useTranslations('ui.infographic');
  const text = useMeasureText();
  const pair = scene.groups.length === 2;
  return (
    <div className="flex flex-col gap-3">
      <ul className={pair ? 'grid grid-cols-2 gap-2' : 'divide-y divide-border'}>
        {scene.groups.map((group) => (
          <li key={group.label} className={pair ? 'row-span-3 grid grid-rows-subgrid gap-1 rounded-md border border-border bg-surface p-3' : 'flex flex-col gap-1 py-2'}>
            <div className={pair ? 'contents' : 'flex items-baseline justify-between gap-3'}>
              <span className="min-w-0 text-sm leading-tight break-words">{group.label}</span>
              <BigFigure measure={group.value} />
            </div>
            <div className="flex min-h-6 flex-wrap content-start gap-0.5">
              {objectParts(group.value.value, scene.objectValue.value).map((part, i) => (
                <span key={i} data-object={part} className="block h-6 overflow-hidden" style={{ width: `${part * 1.5}rem` }}>
                  <Illustration name={scene.object} className="size-6" ground={false} />
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <p className="text-sm text-fg-muted">{t('objectValue', { object: t(`object.${scene.object}`), value: text(scene.objectValue) })}</p>
    </div>
  );
}
