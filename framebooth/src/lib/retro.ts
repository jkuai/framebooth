import { createCanvas } from './utils';

/**
 * The live preview uses this CSS filter (cheap, GPU-accelerated).
 * renderRetro() below is the pixel version used for the saved photos; the
 * numbers are tuned to look alike, so tweak both together.
 */
export const RETRO_CSS_FILTER = 'blur(1.4px) sepia(0.28) saturate(1.35) contrast(1.08) brightness(1.04)';

/** Takes the current video frame (mirrored) and bakes in the retro look. */
export function renderRetro(video: HTMLVideoElement, mirror = true): HTMLCanvasElement {
  const w = video.videoWidth;
  const h = video.videoHeight;
  const out = createCanvas(w, h);
  const ctx = out.getContext('2d', { willReadFrequently: true })!;

  ctx.save();
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  // Soft blur by down/up-sampling (ctx.filter isn't supported in Safari).
  const small = createCanvas(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4)));
  const sctx = small.getContext('2d')!;
  sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(out, 0, 0, small.width, small.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = 0.45;
  ctx.drawImage(small, 0, 0, w, h);
  ctx.globalAlpha = 1;

  // Colour grade: saturation lift, contrast, faded teal shadows, warm highlights, film grain.
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    r = l + (r - l) * 1.25;
    g = l + (g - l) * 1.25;
    b = l + (b - l) * 1.25;
    r = (r - 128) * 1.08 + 128;
    g = (g - 128) * 1.08 + 128;
    b = (b - 128) * 1.08 + 128;
    r = r * 0.92 + 14 + 6;
    g = g * 0.92 + 14;
    b = b * 0.92 + 22 - 6;
    const grain = (Math.random() - 0.5) * 18;
    d[i] = r + grain;
    d[i + 1] = g + grain;
    d[i + 2] = b + grain;
  }
  ctx.putImageData(img, 0, 0);

  // Vignette
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,0,30,0.45)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  return out;
}
