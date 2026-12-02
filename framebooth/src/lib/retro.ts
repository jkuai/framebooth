import { createCanvas } from './utils';

/** Shared by the live preview and captured photos. */
export const RETRO_CSS_FILTER = 'blur(1.4px) sepia(0.28) saturate(1.35) contrast(1.08) brightness(1.04)';

/** Takes the current video frame (mirrored) and bakes in the retro look. */
export function renderRetro(video: HTMLVideoElement, mirror = true): HTMLCanvasElement {
  const w = video.videoWidth;
  const h = video.videoHeight;
  const out = createCanvas(w, h);
  const ctx = out.getContext('2d', { willReadFrequently: true })!;
  const supportsFilter = Reflect.has(ctx, 'filter');

  ctx.save();
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  if (supportsFilter) ctx.filter = RETRO_CSS_FILTER;
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  if (!supportsFilter) {
    const small = createCanvas(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4)));
    const sctx = small.getContext('2d')!;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(out, 0, 0, small.width, small.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = 0.45;
    ctx.drawImage(small, 0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    if (!supportsFilter) {
      const sepiaR = r * 0.393 + g * 0.769 + b * 0.189;
      const sepiaG = r * 0.349 + g * 0.686 + b * 0.168;
      const sepiaB = r * 0.272 + g * 0.534 + b * 0.131;
      r += (sepiaR - r) * 0.28;
      g += (sepiaG - g) * 0.28;
      b += (sepiaB - b) * 0.28;

      const l = r * 0.213 + g * 0.715 + b * 0.072;
      r = (l + (r - l) * 1.35 - 128) * 1.08 + 128;
      g = (l + (g - l) * 1.35 - 128) * 1.08 + 128;
      b = (l + (b - l) * 1.35 - 128) * 1.08 + 128;
      r *= 1.04;
      g *= 1.04;
      b *= 1.04;
    }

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
