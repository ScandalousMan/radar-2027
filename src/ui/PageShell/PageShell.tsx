import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { site } from '@/lib/site';
import { AppearanceToggle } from './AppearanceToggle';
import { SkipLink } from './SkipLink';

export type PageShellProps = {
  /** Contenu principal, rendu dans `<main id="contenu">`. */
  children: ReactNode;
  className?: string;
};

export const MAIN_CONTENT_ID = 'contenu';

const FOOTER_LINK = 'inline-flex min-h-touch items-center rounded-sm underline-offset-4 hover:underline';

/**
 * Gabarit de page : lien « aller au contenu » en premier élément focalisable, en-tête (nom du
 * site, bascule d'apparence), contenu principal, pied (méthodologie, journal, mentions légales,
 * confidentialité, contact).
 */
export function PageShell({ children, className = '' }: PageShellProps) {
  const t = useTranslations('common');
  return (
    <div className={['flex min-h-dvh flex-col', className].filter(Boolean).join(' ')}>
      <SkipLink targetId={MAIN_CONTENT_ID}>{t('skipToContent')}</SkipLink>
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-content items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="rounded-sm text-lg font-semibold tracking-tight">
            {t('siteName')}
          </Link>
          <AppearanceToggle />
        </div>
      </header>
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="mx-auto w-full max-w-content flex-1 px-4 py-10 outline-none">
        {children}
      </main>
      <footer className="border-t border-border">
        <nav aria-label={t('footer.label')} className="mx-auto flex w-full max-w-content flex-wrap gap-x-6 px-4 py-2 text-sm text-fg-muted">
          <Link href="/methodologie" className={FOOTER_LINK}>
            {t('footer.methodology')}
          </Link>
          <Link href="/journal" className={FOOTER_LINK}>
            {t('footer.journal')}
          </Link>
          <Link href="/mentions-legales" className={FOOTER_LINK}>
            {t('footer.legal')}
          </Link>
          <Link href="/confidentialite" className={FOOTER_LINK}>
            {t('footer.privacy')}
          </Link>
          <a href={`mailto:${site.contactEmail}`} className={FOOTER_LINK}>
            {t('footer.contact')}
          </a>
        </nav>
      </footer>
    </div>
  );
}
