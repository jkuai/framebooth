import type { Rect } from '../types';
import { renderRetro } from './retro';
import { createCanvas } from './utils';

/**
 * Grabs the current video frame, applies the retro look to the WHOLE frame
 * (so grain/vignette stay consistent across shots), then crops the frame's
 * rectangle. Rects are in displayed (mirrored) space, which is what
 * renderRetro() outputs, so they map 1:1.
 */
export function snapFrame(video: HTMLVideoElement, rect: Rect): HTMLCanvasElement {
  const full = renderRetro(video, true);
  const sx = Math.round(rect.x * full.width);
  const sy = Math.round(rect.y * full.height);
  const sw = Math.max(1, Math.round(rect.w * full.width));
  const sh = Math.max(1, Math.round(rect.h * full.height));
  const out = createCanvas(sw, sh);
  out.getContext('2d')!.drawImage(full, sx, sy, sw, sh, 0, 0, sw, sh);
  return out;
}
