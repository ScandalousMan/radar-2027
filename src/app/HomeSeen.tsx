'use client';
// Étape « accueil vu » (012, FR-006) : composant sans rendu, l'accueil reste une page serveur.
import { useEffect } from 'react';
import { trackOncePerEntry } from '@/lib/measure';

export function HomeSeen({ version }: { version: number }) {
  useEffect(() => trackOncePerEntry('accueil-vu', { version }), [version]);
  return null;
}
