import type { Point, Rect } from '../types';

export const MAX_FRAMES = 12;
/** Rectangles smaller than this (fraction of the view) are treated as accidental taps. */
export const MIN_FRAME_SIZE = 0.08;

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function rectFromPoints(a: Point, b: Point): Rect {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

export const isUsableRect = (r: Rect) => r.w >= MIN_FRAME_SIZE && r.h >= MIN_FRAME_SIZE;

export const toPercentStyle = (r: Rect) => ({
  left: `${r.x * 100}%`,
  top: `${r.y * 100}%`,
  width: `${r.w * 100}%`,
  height: `${r.h * 100}%`,
});
