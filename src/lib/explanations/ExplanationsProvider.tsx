'use client';

import { useMemo, type ReactNode } from 'react';
import type { Explanations } from '@/core/dataset';
import { ExplanationsContext } from './context';
import { fetchExplanations } from './load';

export type ExplanationsProviderProps = {
  children: ReactNode;
  /** Questions expliquées, lues au build. */
  questions: readonly string[];
  /** Remplace la requête (stories, tests). */
  load?: () => Promise<Explanations>;
};

const fetchOnce = () => fetchExplanations();

/** Dit quelles questions ont une explication. Sans effet sur la sélection, le score ou le lien (018, FR-004). */
export function ExplanationsProvider({ children, questions, load = fetchOnce }: ExplanationsProviderProps) {
  const value = useMemo(() => ({ questions: new Set(questions), load }), [questions, load]);
  return <ExplanationsContext.Provider value={value}>{children}</ExplanationsContext.Provider>;
}
