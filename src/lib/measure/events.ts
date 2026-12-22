// Événements de mesure (012, contracts/measurement-events.md § 1 et § 2) : catalogue fermé et
// construction pure de la charge utile. Aucun autre champ n'est possible (Principe II).
import type { Mode } from '@/core';

export const MEASURE_STEPS = [
  'accueil-vu',
  'sujets-valides',
  'questionnaire-commence',
  'questionnaire-termine',
  'resultats-affiches',
  'resultats-partages-ouverts',
  'partage',
  'verdict-oui',
  'verdict-en-partie',
  'verdict-non',
] as const;

export type MeasureStep = (typeof MEASURE_STEPS)[number];

export type MeasureContext = { readonly mode?: Mode; readonly version: number };

export type MeasureEvent = MeasureContext & {
  readonly name: MeasureStep;
  readonly path: string;
  /** `innerWidth` : seule sa classe est envoyée. */
  readonly width: number;
};

export type ScreenClass = '360x800' | '768x1024' | '1440x900';

type PagePayload = {
  readonly website: string;
  readonly hostname: string;
  readonly url: string;
  readonly screen: ScreenClass;
};

export type UmamiSendBody = {
  readonly type: 'event';
  /** Sans nom, Umami enregistre une page vue ; avec un nom, un événement. */
  readonly payload: PagePayload | (PagePayload & { readonly name: MeasureStep; readonly data: { readonly mode?: 'court' | 'complet'; readonly version: number } });
};

const MODES = { short: 'court', full: 'complet' } as const;

/** Classe d'écran grossière (R3) : jamais la taille réelle. */
export function screenClass(width: number): ScreenClass {
  if (width < 768) return '360x800';
  return width < 1280 ? '768x1024' : '1440x900';
}

/** Chemin seul : ni query string ni fragment, même si on les lui passe. */
function pathOnly(path: string): string {
  const bare = path.split(/[?#]/, 1)[0]!;
  return bare.startsWith('/') ? bare : `/${bare}`;
}

type Target = { readonly websiteId: string; readonly hostname: string };

function pagePayload(page: Pick<MeasureEvent, 'path' | 'width'>, target: Target): PagePayload {
  return { website: target.websiteId, hostname: target.hostname, url: pathOnly(page.path), screen: screenClass(page.width) };
}

/** Page vue : les seuls champs communs. Sans elle, la vue d'ensemble d'Umami reste à zéro. */
export function buildPageView(page: Pick<MeasureEvent, 'path' | 'width'>, target: Target): UmamiSendBody {
  return { type: 'event', payload: pagePayload(page, target) };
}

export function buildPayload(event: MeasureEvent, target: Target) {
  return {
    type: 'event',
    payload: {
      ...pagePayload(event, target),
      name: event.name,
      data: { ...(event.mode ? { mode: MODES[event.mode] } : {}), version: event.version },
    },
  } as const satisfies UmamiSendBody;
}
