/** All geometry is normalised (0–1) against the *displayed, mirrored* camera view. */
export interface Point { x: number; y: number }
export interface Rect { x: number; y: number; w: number; h: number }

export interface BoothFrame {
  id: string;
  rect: Rect;
  /** Retro-filtered crop taken for this frame, or null until it's been shot. */
  photo: HTMLCanvasElement | null;
}

export type Phase = 'landing' | 'loading' | 'draw' | 'capture' | 'review';
export type OuterFrameId = 'none' | 'polaroid' | 'film' | 'gilded' | 'neon';
export type BackgroundId = 'paper' | 'ink' | 'bubblegum' | 'lagoon' | 'sunset';

/** Output of a gesture interpreter: where the hand is and whether it's "pressing". */
export interface HandPointer { x: number; y: number; active: boolean }
