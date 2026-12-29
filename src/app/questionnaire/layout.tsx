// Layout du parcours : partie serveur, qui lit au build les questions expliquées (018, R2). Le lien
// s'affiche ainsi avec la question, sans requête ; aucun contenu d'explication dans le HTML.
import type { ReactNode } from 'react';
import { explainedQuestions } from '@/lib/explanations/load.server';
import { QuestionnaireShell } from './QuestionnaireShell';

export default function QuestionnaireLayout({ children }: { children: ReactNode }) {
  return <QuestionnaireShell explained={explainedQuestions()}>{children}</QuestionnaireShell>;
}
