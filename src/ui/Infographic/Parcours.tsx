import { useTranslations } from 'next-intl';
import { Illustration } from '../Illustration';
import { type SceneOf, useMeasureText } from './figures';
import { onScale, pages, pageStep } from './geometry';

/** Combien de temps : une page de calendrier par durée, la même échelle sur chaque ligne. */
export function Parcours({ scene }: { scene: SceneOf<'parcours'> }) {
  const t = useTranslations('ui.infographic');
  const text = useMeasureText();
  const { max, unit } = scene.scale;
  const proposed = onScale(scene.proposed.value, scene.proposed.unit, unit);
  const page = { object: t('object.page-calendrier'), value: text({ value: pageStep(max), unit }) };
  return (
    <div className="flex flex-col gap-1 text-sm">
      <p className="flex items-center gap-2">
        <span className="size-5 shrink-0 rounded-sm ring-3 ring-accent ring-inset" />
        {t('proposed', { value: text(scene.proposed) })}
      </p>
      <p className="text-fg-muted">{t('objectValue', page)}</p>
      <ul className="divide-y divide-border">
        {scene.lines.map((line) => (
          <li key={line.label} className="flex flex-col gap-2 py-3">
            <div className="flex items-center gap-3">
              <Illustration name={line.object} />
              <div className="min-w-0">
                <p className="text-base leading-tight font-semibold">{line.label}</p>
                <p className="text-fg-muted">{t('current', { value: text(line.current) })}</p>
              </div>
            </div>
            <ol className="flex gap-1">
              {pages(onScale(line.current.value, line.current.unit, unit), proposed, max).map((p) => (
                <li
                  key={p.end}
                  data-filled={p.filled}
                  data-proposed={p.proposed || undefined}
                  className={`relative flex h-8 min-w-0 flex-1 flex-col overflow-hidden rounded-sm bg-surface ${p.proposed ? 'ring-3 ring-accent' : 'ring-1 ring-fg-muted'}`}
                >
                  <span className={`h-1.5 shrink-0 ${p.filled > 0 ? 'bg-illus-1' : 'bg-border'}`} />
                  <span className="relative flex flex-1 items-center justify-center">
                    <span className="absolute inset-y-0 left-0 bg-illus-1-soft" style={{ width: `${p.filled * 100}%` }} />
                    <span className="relative text-xs font-medium">{p.end}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="text-base leading-tight">{line.effect}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
