import type { BackgroundId, BoothFrame, OuterFrameId, Rect } from '../types';
import { getBackground } from './backgrounds';
import { hueRotate } from './color';
import { getOuterFrame } from './outerFrames';
import { createCanvas } from './utils';

export interface ComposeOptions {
  width: number;
  height: number;
  frames: BoothFrame[];
  backgroundPhoto: HTMLCanvasElement | null;
  hue: number;
  background: BackgroundId;
  outerFrame: OuterFrameId;
}

export interface ComposeResult {
  canvas: HTMLCanvasElement;
  /** Where the photo area sits inside the final canvas, normalised 0–1 (used for click hotspots). */
  inner: Rect;
}

/**
 * Builds the final single image: background + every framed photo at its drawn
 * position → hue shift → outer frame around the whole thing.
 */
export function composePhoto(o: ComposeOptions): ComposeResult {
  const { width: w, height: h } = o;

  const content = createCanvas(w, h);
  const cctx = content.getContext('2d', { willReadFrequently: true })!;
  const bg = getBackground(o.background);
  const grad = cctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bg.stops[0]);
  grad.addColorStop(1, bg.stops[1]);
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, w, h);
  if (o.backgroundPhoto) cctx.drawImage(o.backgroundPhoto, 0, 0, w, h);

  for (const f of o.frames) {
    if (!f.photo) continue;
    const x = f.rect.x * w;
    const y = f.rect.y * h;
    const fw = f.rect.w * w;
    const fh = f.rect.h * h;
    const border = Math.max(3, w * 0.004);
    cctx.save();
    cctx.shadowColor = 'rgba(0,0,0,0.35)';
    cctx.shadowBlur = w * 0.01;
    cctx.shadowOffsetY = w * 0.004;
    cctx.fillStyle = '#fff';
    cctx.fillRect(x - border, y - border, fw + border * 2, fh + border * 2);
    cctx.restore();
    cctx.drawImage(f.photo, x, y, fw, fh);
  }

  hueRotate(content, o.hue);

  const def = getOuterFrame(o.outerFrame);
  const pad = def.padding(w, h);
  const tw = Math.round(w + pad.left + pad.right);
  const th = Math.round(h + pad.top + pad.bottom);
  const total = createCanvas(tw, th);
  const ctx = total.getContext('2d')!;
  const inner = { x: pad.left, y: pad.top, w, h };
  def.drawBack(ctx, { w: tw, h: th }, inner);
  ctx.drawImage(content, inner.x, inner.y);
  def.drawFront?.(ctx, { w: tw, h: th }, inner);

  return {
    canvas: total,
    inner: { x: inner.x / tw, y: inner.y / th, w: w / tw, h: h / th },
  };
}
