import { useFormatter, useTranslations } from 'next-intl';
import { Fragment } from 'react';
import { citedInfographicSources, type ExplanationSource, type PublishedInfographic } from '@/core/dataset';
import { Illustration } from '../Illustration';
import { AvantApres } from './AvantApres';
import { Evolution } from './Evolution';
import { type Measure, type Scene, useMeasureText } from './figures';
import { Flux } from './Flux';
import { Mecanisme } from './Mecanisme';
import { Parcours } from './Parcours';
import { Quantites } from './Quantites';

export type InfographicProps = { infographic: PublishedInfographic; sources: readonly ExplanationSource[] };

/**
 * Infographie d'une explication (018, contracts/ui-et-textes.md), dessinée à partir des données.
 * La scène est masquée aux lecteurs d'écran, qui reçoivent une phrase et un tableau ; options
 * ouvertes, période, pays sans donnée et source sont lus par tous. Aucune animation.
 */
export function Infographic({ infographic: i, sources }: InfographicProps) {
  const t = useTranslations('ui.infographic');
  const format = useFormatter();
  const source = useSourceLine(i, sources);
  return (
    <figure className="@container relative rounded-lg bg-bg p-3 text-fg">
      <figcaption className="mb-3 leading-tight font-semibold">{i.title}</figcaption>
      <div aria-hidden="true" className="flex flex-col gap-4">
        {i.scenes.map((scene, n) => (
          <Fragment key={n}>
            {n > 0 ? <hr className="border-border" /> : null}
            <SceneView scene={scene} />
          </Fragment>
        ))}
      </div>
      <div className="sr-only">
        <p>{i.textEquivalent}</p>
        <FigureTable scenes={i.scenes} />
      </div>
      {i.openOptions ? (
        <div className="mt-4 border-t-2 border-dashed border-fg-muted pt-3">
          <p className="mb-2 leading-tight font-semibold">{i.openOptions.question}</p>
          <ul className="grid auto-rows-fr grid-cols-2 gap-2 @lg:grid-flow-col @lg:grid-cols-none @lg:auto-cols-fr">
            {i.openOptions.options.map((option) => (
              <li key={option.label} className="flex flex-col items-center gap-1.5 rounded-md border-2 border-dashed border-fg-muted p-2 text-center text-sm leading-tight">
                <Illustration name={option.object} />
                <span className="max-w-full break-words hyphens-auto">{option.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-3 flex flex-col gap-1 text-xs text-fg-muted">
        {i.missingCountries?.length ? <p>{t('missing', { countries: format.list(i.missingCountries.map((c) => t(`country.${c}`))) })}</p> : null}
        {i.period ? <p>{t(`period.${i.period.reason}`, { from: String(i.period.from) })}</p> : null}
        <p className="break-words">{source}</p>
      </div>
    </figure>
  );
}

function SceneView({ scene }: { scene: Scene }) {
  switch (scene.form) {
    case 'flux':
      return <Flux scene={scene} />;
    case 'parcours':
      return <Parcours scene={scene} />;
    case 'mecanisme':
      return <Mecanisme scene={scene} />;
    case 'avant-apres':
      return <AvantApres scene={scene} />;
    case 'quantites':
      return <Quantites scene={scene} />;
    case 'evolution':
      return <Evolution scene={scene} />;
  }
}

/** Périmètre, année, puis chaque document cité une fois, avec toutes ses pages. */
function useSourceLine(i: PublishedInfographic, sources: readonly ExplanationSource[]): string {
  const t = useTranslations('ui.infographic');
  const format = useFormatter();
  const year = String(i.year);
  const documents = citedInfographicSources(i).flatMap(({ source, pages }) => {
    const found = sources.find((s) => s.id === source);
    if (!found) return [];
    const { publisher, title } = found;
    return [pages.length > 0 ? t('documentPages', { publisher, title, pages: format.list(pages).replaceAll(' ', '\u00a0') }) : t('document', { publisher, title })];
  });
  // Une scène sans chiffre (« avant et après ») ne cite aucun document.
  if (documents.length === 0) return t('noSource', { scope: i.scope, year });
  return t('source', { scope: i.scope, year, source: documents.join('\u00a0; ') });
}

type Row = { label: string; measure: Measure };

function FigureTable({ scenes }: { scenes: readonly Scene[] }) {
  const t = useTranslations('ui.infographic');
  const text = useMeasureText();
  const rows = scenes.flatMap((scene): Row[] => {
    switch (scene.form) {
      case 'flux':
        return [...scene.origins, scene.arrival].map((m) => ({ label: m.label, measure: m.value }));
      case 'parcours':
        return scene.lines.map((l) => ({ label: l.label, measure: l.current }));
      case 'mecanisme':
        return scene.steps.flatMap((s) => (s.value ? [{ label: s.text, measure: s.value }] : []));
      case 'avant-apres':
        return [];
      case 'quantites':
        return scene.groups.map((g) => ({ label: g.label, measure: g.value }));
      case 'evolution':
        return [...scene.dates, ...(scene.legalTarget ? [{ ...scene.legalTarget, label: `${t('legalTarget')}, ${scene.legalTarget.label}` }] : [])].map((d) => ({ label: `${d.year}, ${d.label}`, measure: d.value }));
    }
  });
  if (rows.length === 0) return null;
  const proposed = scenes.flatMap((s) => (s.form === 'parcours' ? [s.proposed] : []));
  return (
    <>
      {proposed.map((p) => (
        <p key={`${p.value}${p.unit}`}>{t('proposed', { value: text(p) })}</p>
      ))}
      <table>
        <caption>{t('tableCaption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('tableItem')}</th>
            <th scope="col">{t('tableValue')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td>{text(row.measure)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
