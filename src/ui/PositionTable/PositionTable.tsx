'use client';

import { useFormatter, useTranslations } from 'next-intl';
import type { CrossView, PlaceCandidate, PlacePosition, PlaceSubject, PlaceView } from '@/lib/results/types';

export type PositionTableProps = {
  view: PlaceView;
  cross: CrossView;
  /** Ouvre la fiche d'un candidat, avec ou sans scène. */
  onOpen?: (candidateId: string) => void;
  /** Déplié d'emblée quand la scène n'est pas affichée ; le lecteur peut toujours replier. */
  defaultOpen?: boolean;
  className?: string;
};

const STAR = '★';

/**
 * Vues croisées en tableau (015, US4 2) : le répondant, puis les candidats par rang, puis les non
 * classés. Le côté de chaque position en toutes lettres, jamais en chiffres (FR-014) ; l'accord en
 * pourcentage. Sous 640 px, un bloc par candidat.
 */
export function PositionTable({ view, cross, onOpen, defaultOpen = false, className = '' }: PositionTableProps) {
  const t = useTranslations('ui.positionTable');
  const tSide = useTranslations('ui.place.side');
  const tThemes = useTranslations('ui.themeScoreList');
  const tResults = useTranslations('results');
  const format = useFormatter();
  const indices = cross.subjects.map((key) => view.subjects.findIndex((s) => s.key === key));
  const subjects = indices.map((i) => view.subjects[i]!);
  const listed = new Set([...cross.placed.map((c) => c.candidateId), ...cross.unknown]);
  const candidates = view.candidates.filter((c) => listed.has(c.candidateId));

  const sideText = (position: PlacePosition, { terms }: PlaceSubject) => {
    if (!position) return <span className="text-fg-muted">{t('unknown')}</span>;
    const { side } = position;
    return <span>{side.degree === 'between' ? tSide('between') : tSide(side.degree, { term: terms[side.pole] })}</span>;
  };
  const subjectName = (s: PlaceSubject) =>
    s.priority ? (
      <>
        <span className="sr-only">{tThemes('priorityTheme', { label: s.label })}</span>
        <span aria-hidden="true">
          {STAR} {s.label}
        </span>
      </>
    ) : (
      s.label
    );
  const name = (c: PlaceCandidate) => {
    const notes = [c.rank === null ? t('unranked') : null, c.withdrawn ? tResults('withdrawn') : null, cross.closest.includes(c.candidateId) ? t('closest') : null].filter((n) => n !== null);
    const label = c.rank === null ? c.name : t('ranked', { rank: c.rank, name: c.name });
    return (
      <>
        {onOpen ? (
          <button type="button" data-place-open={c.candidateId} aria-label={t('open', { name: label })} className="min-h-touch max-w-full rounded-sm text-left font-semibold break-words text-accent underline underline-offset-2" onClick={() => onOpen(c.candidateId)}>
            {label}
          </button>
        ) : (
          <span className="font-semibold">{label}</span>
        )}
        {notes.map((note) => (
          <span key={note} className="font-normal text-fg-muted">
            {' · '}
            {note}
          </span>
        ))}
      </>
    );
  };
  const agreement = (c: PlaceCandidate, i: number) => {
    const percent = c.agreements[i] ?? null;
    return <span className="block text-fg-muted">{percent === null ? t('noAgreement') : t('agreement', { percent: format.number(percent / 100, { style: 'percent', maximumFractionDigits: 0 }) })}</span>;
  };

  return (
    <details open={defaultOpen} data-position-table="" className={['text-sm', className].filter(Boolean).join(' ')}>
      <summary className="min-h-touch cursor-pointer py-3 font-medium text-accent">{t('show')}</summary>

      {/* Moins de 640 px : un bloc par personne, une entrée par sujet. */}
      <ul className="flex flex-col gap-3 sm:hidden" data-layout="blocks">
        <li className="rounded-md border border-border bg-surface p-3">
          <p className="font-semibold">{t('you')}</p>
          <dl className="mt-2 flex flex-col gap-2">
            {subjects.map((s) => (
              <div key={s.key}>
                <dt className="text-fg-muted">{subjectName(s)}</dt>
                <dd>{sideText(s.respondent, s)}</dd>
              </div>
            ))}
          </dl>
        </li>
        {candidates.map((c) => (
          <li key={c.candidateId} className="rounded-md border border-border bg-surface p-3">
            <p className="break-words">{name(c)}</p>
            <dl className="mt-2 flex flex-col gap-2">
              {subjects.map((s, k) => (
                <div key={s.key}>
                  <dt className="text-fg-muted">{subjectName(s)}</dt>
                  <dd>
                    {sideText(c.positions[indices[k]!] ?? null, s)}
                    {agreement(c, indices[k]!)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* À partir de 640 px : tableau. */}
      <div className="hidden sm:block" data-layout="table">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{t('caption')}</caption>
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className="py-2 pr-3 text-left align-bottom font-medium text-fg-muted">
                {t('candidate')}
              </th>
              {subjects.map((s) => (
                <th key={s.key} scope="col" className="px-2 py-2 text-left align-bottom font-semibold break-words">
                  {subjectName(s)}
                  <span className="block font-normal text-fg-muted">{t('poles', { negative: s.terms.negative, positive: s.terms.positive })}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border" data-position-row="you">
              <th scope="row" className="py-2 pr-3 text-left align-top font-semibold">
                {t('you')}
              </th>
              {subjects.map((s) => (
                <td key={s.key} className="px-2 py-2 align-top break-words">
                  {sideText(s.respondent, s)}
                </td>
              ))}
            </tr>
            {candidates.map((c) => (
              <tr key={c.candidateId} className="border-b border-border" data-position-row={c.candidateId}>
                <th scope="row" className="py-2 pr-3 text-left align-top font-normal break-words">
                  {name(c)}
                </th>
                {subjects.map((s, k) => (
                  <td key={s.key} className="px-2 py-2 align-top break-words">
                    {sideText(c.positions[indices[k]!] ?? null, s)}
                    {agreement(c, indices[k]!)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
