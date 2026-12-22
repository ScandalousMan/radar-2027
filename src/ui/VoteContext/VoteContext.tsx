import { useTranslations } from 'next-intl';
import type { PublishedVote } from '@/core/dataset';

export type VoteContextProps = {
  vote: PublishedVote;
  /** Date du scrutin, déjà formatée. */
  date: string;
  className?: string;
};

/**
 * Vote nominatif d'un candidat et répartition de son groupe d'alors (014 US2). Le groupe est un
 * contexte : la mention le rappelle, et rien de ce bloc n'entre dans la proximité (FR-008).
 */
export function VoteContext({ vote, date, className = '' }: VoteContextProps) {
  const t = useTranslations('ui.voteContext');
  return (
    <section aria-label={t('label', { number: vote.number })} className={['flex flex-col gap-2 rounded-md border border-border p-3 text-sm', className].filter(Boolean).join(' ')}>
      <p className="font-medium">{t('title', { number: vote.number, legislature: vote.legislature, date })}</p>
      <p className="break-words">
        <span className="text-fg-muted">{t('object')}</span>
        {'\u00a0: '}
        {vote.object}
      </p>
      <dl className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
        <dt className="text-fg-muted">{t('candidateVote')}</dt>
        <dd>
          <span className="font-medium">{t(`sense.${vote.sense}`)}</span>
          {vote.corrected ? <span className="text-fg-muted"> · {t('corrected')}</span> : null}
        </dd>
        <dt className="text-fg-muted">{t('group')}</dt>
        <dd>
          <span className="font-medium">{vote.group.name}</span>
          {'\u00a0: '}
          {t('split', { pour: vote.group.pour, contre: vote.group.contre, abstention: vote.group.abstention })}
        </dd>
      </dl>
      <p className="text-xs text-fg-muted">{t('groupNote')}</p>
    </section>
  );
}
