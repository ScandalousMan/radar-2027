// Page de résultats (contracts/routes-and-views.md § Route, R6, R13). FR-029 : métadonnées
// génériques, identiques pour tous les liens (aucune réponse, aucun sujet, aucun nom, aucun
// score) ; le HTML statique ne contient que le titre et l'état « chargement ». Le fragment est
// lu côté client par `ResultsApp`.
import type { Metadata, ResolvingMetadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ExplanationsProvider } from '@/lib/explanations/ExplanationsProvider';
import { explainedQuestions } from '@/lib/explanations/load.server';
import { GlossaryProvider } from '@/lib/glossary/GlossaryProvider';
import { ResultsApp } from './ResultsApp';

export async function generateMetadata(_props: unknown, parent: ResolvingMetadata): Promise<Metadata> {
  const t = await getTranslations('results.meta');
  // Redéfinir `openGraph` écarte l'image héritée : elle est reprise de la racine (012, FR-003).
  const inherited = await parent;
  return {
    title: t('title'),
    description: t('description'),
    openGraph: { title: t('title'), description: t('description'), type: 'website', images: inherited.openGraph?.images },
    twitter: { card: 'summary_large_image', images: inherited.twitter?.images },
  };
}

export default function ResultsPage() {
  // Glossaire récupéré côté client en parallèle du jeu de données (009, FR-021 : sans effet sur le résultat).
  return (
    <GlossaryProvider>
      {/* Identifiants des questions expliquées seulement : le contenu est demandé à l'ouverture (018). */}
      <ExplanationsProvider questions={explainedQuestions()}>
        <ResultsApp />
      </ExplanationsProvider>
    </GlossaryProvider>
  );
}
