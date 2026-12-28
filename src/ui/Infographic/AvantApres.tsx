import { useTranslations } from 'next-intl';
import { Illustration } from '../Illustration';
import type { SceneOf } from './figures';

/** Ce qui changerait : la même scène deux fois. Seule la différence est encadrée, et elle est écrite. */
export function AvantApres({ scene }: { scene: SceneOf<'avant-apres'> }) {
  const t = useTranslations('ui.infographic');
  return (
    <div className="grid gap-3 @md:grid-cols-2">
      {(['before', 'after'] as const).map((side) => (
        <section key={side} className="flex flex-col gap-2 rounded-md border border-border bg-surface p-2">
          <p className="px-1 font-semibold">{scene[side]}</p>
          <ul className="flex flex-1 flex-col gap-2">
            {scene.items.map((item) => {
              const highlighted = side === 'after' && item.state === 'change';
              return (
                <li key={item.label} data-changed={highlighted || undefined} className={`flex items-center gap-3 rounded-md border-2 p-2 ${highlighted ? 'border-accent' : 'border-transparent'}`}>
                  <Illustration name={item.object} />
                  <span className="min-w-0 text-sm leading-tight break-words">
                    {highlighted ? <span className="mb-0.5 block font-medium text-accent">{t('changed')}</span> : null}
                    <span className="block text-fg-muted">{item.label}</span>
                    <span className="block text-base leading-tight font-medium">{item[side]}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
