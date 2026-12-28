import type { ReactNode } from 'react';
import type { IllustrationName } from '@/core/dataset';

const GROUND = <path d="M2 57h60" className="stroke-fg" strokeWidth="2.5" strokeLinecap="round" />;

/**
 * Bibliothèque commune des infographies (018, blueprint-infographies.md) : formes pleines, trait de
 * sol commun, trois couleurs d'illustration au plus. Aucun visage, drapeau, ni signe de hausse ou de
 * baisse : c'est l'étiquette qui dit le sens. `ILLUSTRATION_NAMES` impose un dessin par nom.
 */
const DRAWINGS: Record<IllustrationName, ReactNode> = {
  'centrale-nucleaire': (
    <>
      <path d="M14 13c-4-1-4-7 1-7 2-4 8-3 8 1 4 0 4 6 0 6zM41 24c-3-1-3-6 1-6 2-3 7-2 7 1 3 0 3 5 0 5z" className="fill-fg-muted" />
      <path d="M9 18h18c-1 13 0 24 5 38H4c5-14 6-25 5-38zM38 28h14c-1 10 0 18 5 28H35c4-10 4-18 3-28z" className="fill-illus-1" />
    </>
  ),
  renouvelables: (
    <>
      <circle cx="49" cy="15" r="8" className="fill-illus-4" />
      <path d="M22 26l-2 30h5l-1-30zM23 24L20 3c4 1 6 10 5 20zM23 24l19 9c-4 3-14-2-20-7zM23 24L6 37c-1-5 8-12 16-15z" className="fill-illus-2" />
      <circle cx="23" cy="24" r="3" className="fill-surface stroke-illus-2" strokeWidth="2" />
      <path d="M38 42h20l4 12H36z" className="fill-illus-1" />
      <path d="M48 42v12M37 48h23" className="stroke-surface" strokeWidth="1.5" />
    </>
  ),
  'centrale-gaz': (
    <>
      <path d="M39 13c-3-2-1-6 2-5 1-4 7-3 7 0 3 0 3 5 0 5z" className="fill-fg-muted" />
      <path d="M8 56V34l14 8v-8l14 8V18h9v38z" className="fill-illus-3" />
      <path d="M14 48h5M26 48h5" className="stroke-surface" strokeWidth="3" />
      <path d="M53 56c-7 0-9-9-3-15 1 3 3 3 3-3 6 5 9 18 0 18z" className="fill-illus-4" />
    </>
  ),
  pylone: (
    <path
      d="M28 6h8l3 12h11M14 18h11l3-12M23 30h18M25 18h14l7 38M25 18l-7 38M21 40h22L18 56M43 40l3 16M14 18v5M50 18v5"
      className="fill-none stroke-illus-1"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  ),
  ampoule: (
    <>
      <path d="M32 5c-10 0-17 7-17 16 0 7 4 10 7 14 1 2 1 4 1 5h18c0-1 0-3 1-5 3-4 7-7 7-14 0-9-7-16-17-16z" className="fill-illus-4" />
      <path d="M27 40v-9l-4-6M37 40v-9l4-6" className="fill-none stroke-surface" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 45h16M25 50h14" className="stroke-illus-1" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  ville: (
    <>
      <path d="M4 56V34l11-9 11 9v22zM28 56V8h16v48zM46 56V24h14v32z" className="fill-illus-1" />
      <path d="M32 13h3v4h-3zM37 13h3v4h-3zM32 22h3v4h-3zM37 22h3v4h-3zM32 31h3v4h-3zM37 31h3v4h-3zM32 40h3v4h-3zM50 29h3v4h-3zM50 38h3v4h-3zM55 38h2v4h-2zM8 38h4v4H8zM18 38h4v4h-4zM12 47h6v9h-6z" className="fill-surface" />
    </>
  ),
  commerce: (
    <>
      <path d="M10 26h44v30H10z" className="fill-illus-2-soft stroke-illus-2" strokeWidth="2.5" />
      <path d="M6 11h52l3 14a7 7 0 0 1-14 0 7 7 0 0 1-15 0 7 7 0 0 1-15 0 7 7 0 0 1-14 0z" className="fill-illus-2" />
      <path d="M17 38h12v18H17zM36 38h12v9H36z" className="fill-illus-1" />
    </>
  ),
  etat: (
    <path d="M32 6l27 14H5zM9 24h7v20H9zM22 24h7v20h-7zM35 24h7v20h-7zM48 24h7v20h-7zM5 47h54v6H5z" className="fill-illus-1" />
  ),
  'protection-sociale': (
    <>
      <path d="M32 4l22 8v17c0 12-9 20-22 25C19 49 10 41 10 29V12z" className="fill-illus-2-soft stroke-illus-2" strokeWidth="3" strokeLinejoin="round" />
      <path d="M32 43L20 31c-5-6 3-14 9-9l3 3 3-3c6-5 14 3 9 9z" className="fill-illus-2" />
    </>
  ),
  piece: (
    <>
      <path d="M5 26v14c0 8 12 15 27 15s27-7 27-15V26z" className="fill-illus-3" />
      <ellipse cx="32" cy="25" rx="27" ry="15" className="fill-illus-4" />
      <ellipse cx="32" cy="25" rx="18" ry="9" className="fill-none stroke-surface" strokeWidth="2.5" />
    </>
  ),
  'page-calendrier': (
    <>
      <path d="M9 14h46v40H9z" className="fill-illus-1-soft stroke-illus-1" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M9 14h46v11H9z" className="fill-illus-1" />
      <path d="M21 8v10M43 8v10" className="stroke-illus-4" strokeWidth="4" strokeLinecap="round" />
      <path d="M17 32h6v6h-6zM29 32h6v6h-6zM41 32h6v6h-6zM17 43h6v6h-6zM29 43h6v6h-6z" className="fill-illus-1" />
    </>
  ),
  'aide-handicap': (
    <>
      <circle cx="27" cy="9" r="5" className="fill-illus-1" />
      <path d="M27 17v17h15l6 14M28 24h11" className="fill-none stroke-illus-1" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 27a14 14 0 1 0 20 17" className="fill-none stroke-illus-3" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  'aide-revenu': (
    <>
      <path d="M10 19l32-11v11" className="fill-illus-1-soft stroke-illus-1" strokeWidth="3" strokeLinejoin="round" />
      <path d="M7 19h44a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5z" className="fill-illus-1" />
      <path d="M44 31h15v13H44a6.5 6.5 0 0 1 0-13z" className="fill-surface stroke-illus-1" strokeWidth="3" />
      <circle cx="46" cy="37.5" r="2.5" className="fill-illus-4" />
    </>
  ),
  'aide-vieillesse': (
    <>
      <path d="M14 30v-9a9 9 0 0 1 9-9h18a9 9 0 0 1 9 9v9" className="fill-illus-1-soft stroke-illus-1" strokeWidth="3" />
      <path d="M8 32a6 6 0 0 1 12 0v6h24v-6a6 6 0 0 1 12 0v18H8z" className="fill-illus-1" />
      <path d="M14 50v6M50 50v6" className="stroke-illus-3" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
};

export type IllustrationProps = {
  name: IllustrationName;
  className?: string;
  /** Trait de sol ; retiré quand l'objet est répété en petit pour être compté. */
  ground?: boolean;
};

/** Objet décoratif : le texte voisin porte toujours l'information. */
export function Illustration({ name, className = 'size-12', ground = true }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={`block shrink-0 ${className}`}>
      {DRAWINGS[name]}
      {ground ? GROUND : null}
    </svg>
  );
}
