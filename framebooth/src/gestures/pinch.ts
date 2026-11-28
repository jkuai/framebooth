import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { HandPointer } from '../types';

/**
 * A gesture interpreter turns raw MediaPipe landmarks into a pointer.
 * The rest of the app only knows about HandPointer, so to try a different
 * motion (point to move + fist to draw, two-hand corners, etc.) write another
 * interpreter with this signature and pass it to useHandPointer().
 */
export type GestureInterpreter = (landmarks: NormalizedLandmark[] | null) => HandPointer | null;

interface PinchOptions {
  /** Pinch engages below this thumb–index distance (relative to hand size). */
  engage?: number;
  /** Pinch releases above this distance (higher than engage = hysteresis, no flicker). */
  release?: number;
  /** 0–1, higher = snappier but jitterier cursor. */
  smoothing?: number;
}

const dist = (a: NormalizedLandmark, b: NormalizedLandmark) => Math.hypot(a.x - b.x, a.y - b.y);

/** Default gesture: pinch thumb + index to press, release to commit. */
export function createPinchInterpreter({ engage = 0.28, release = 0.45, smoothing = 0.35 }: PinchOptions = {}): GestureInterpreter {
  let active = false;
  let sx: number | null = null;
  let sy: number | null = null;

  return (lm) => {
    if (!lm) {
      active = false;
      sx = sy = null;
      return null;
    }
    const thumb = lm[4];
    const index = lm[8];
    const handSize = dist(lm[0], lm[9]) || 1e-6; // wrist → middle-finger knuckle
    const ratio = dist(thumb, index) / handSize;
    active = active ? ratio < release : ratio < engage;

    // x is flipped because the on-screen view is mirrored.
    const tx = 1 - (thumb.x + index.x) / 2;
    const ty = (thumb.y + index.y) / 2;
    sx = sx === null ? tx : sx + (tx - sx) * smoothing;
    sy = sy === null ? ty : sy + (ty - sy) * smoothing;
    return { x: sx, y: sy!, active };
  };
}
