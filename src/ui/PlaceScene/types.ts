// Contrat entre la section et le moteur de la scène (015, contracts/ui-components.md). Aucun import de three.
import type { SeriesSlot, ThemeKey } from '@/lib/results/types';

/** Repère de la scène : `y` vers le haut ; vu du dessus, `x` et `z` sont ceux du radar. */
export type Vec3 = { readonly x: number; readonly y: number; readonly z: number };

export type PointRef = { readonly candidateId: string; readonly axisKey: ThemeKey };

export type ScenePoint = PointRef & {
  readonly at: Vec3;
  /** `null` : candidat non affiché, atténué. */
  readonly slot: SeriesSlot | null;
  /** Accord le plus élevé de l'axe (FR-007) : seule raison d'un point plus gros. */
  readonly best: boolean;
};

/** Trait plein d'un tracé ; les motifs et pointillés sont déjà découpés en traits. */
export type SceneDash = { readonly from: Vec3; readonly to: Vec3; readonly thin: boolean };

/** Étage d'un candidat affiché : tracé, plan et liseré. */
export type SceneLevel = {
  readonly candidateId: string;
  readonly slot: SeriesSlot;
  readonly y: number;
  readonly dashes: readonly SceneDash[];
};

export type SceneAxis = {
  readonly key: ThemeKey;
  readonly priority: boolean;
  /** Bord de la colonne, en bas et en haut. */
  readonly foot: Vec3;
  readonly head: Vec3;
};

export type SceneModel = {
  readonly radius: number;
  /** Hauteur totale, centrée sur l'origine. */
  readonly height: number;
  readonly axes: readonly SceneAxis[];
  readonly points: readonly ScenePoint[];
  readonly levels: readonly SceneLevel[];
};

/** Couleurs lues dans les tokens par l'hôte, jamais écrites dans le moteur. */
export type SceneColors = {
  readonly surface: string;
  readonly fg: string;
  readonly fgMuted: string;
  readonly accent: string;
  readonly you: string;
  readonly series: Readonly<Record<SeriesSlot, string>>;
};

export type Project = (p: Vec3) => { readonly x: number; readonly y: number };

export type Rotation = 'left' | 'right' | 'up' | 'down';

/** `onPick` et `onHover` viendront avec la fiche (T040). */
export type SceneOptions = {
  readonly colors: SceneColors;
  readonly reducedMotion: boolean;
  /** Appelé après chaque image, en pixels CSS du canevas : place les textes HTML. */
  onFrame(project: Project): void;
  onLost(): void;
};

export type SceneHandle = {
  setModel(model: SceneModel): void;
  setColors(colors: SceneColors): void;
  setReducedMotion(reduced: boolean): void;
  rotate(direction: Rotation): void;
  recenter(): void;
  /** Section à l'écran ou non : hors écran, aucune image n'est rendue. */
  setActive(active: boolean): void;
  dispose(): void;
};

export type SceneModule = { createScene(canvas: HTMLCanvasElement, options: SceneOptions): SceneHandle };

export type SceneStatus = 'idle' | 'loading' | 'ready' | 'unavailable';
