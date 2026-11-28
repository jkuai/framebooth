import type { OuterFrameId } from '../types';

export interface Pad { top: number; right: number; bottom: number; left: number }
export interface Box { x: number; y: number; w: number; h: number }
type Ctx = CanvasRenderingContext2D;
type Size = { w: number; h: number };

export interface OuterFrameDef {
  id: OuterFrameId;
  label: string;
  /** Extra space added around the photo, in px, given the photo's size. */
  padding: (w: number, h: number) => Pad;
  /** Painted before the photo (backgrounds, textures). */
  drawBack: (ctx: Ctx, total: Size, inner: Box) => void;
  /** Painted after the photo (borders, glow, text). */
  drawFront?: (ctx: Ctx, total: Size, inner: Box) => void;
}

const unit = (inner: Box) => Math.min(inner.w, inner.h);
const even = (n: number): Pad => ({ top: n, right: n, bottom: n, left: n });

function roundRectPath(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const OUTER_FRAMES: OuterFrameDef[] = [
  {
    id: 'none',
    label: 'None',
    padding: () => even(0),
    drawBack: () => {},
  },
  {
    id: 'polaroid',
    label: 'Polaroid',
    padding: (w, h) => {
      const u = Math.min(w, h);
      return { top: u * 0.05, right: u * 0.05, bottom: u * 0.17, left: u * 0.05 };
    },
    drawBack: (ctx, t) => {
      ctx.fillStyle = '#f7f2e6';
      ctx.fillRect(0, 0, t.w, t.h);
    },
    drawFront: (ctx, t, inner) => {
      const u = unit(inner);
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = Math.max(1, u * 0.002);
      ctx.strokeRect(inner.x, inner.y, inner.w, inner.h);
      ctx.fillStyle = '#3b3550';
      ctx.font = `${u * 0.06}px "Caveat", "Segoe Script", "Bradley Hand", cursive`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('framebooth', t.w / 2, inner.y + inner.h + (t.h - inner.y - inner.h) / 2);
    },
  },
  {
    id: 'film',
    label: 'Film strip',
    padding: (w, h) => {
      const u = Math.min(w, h);
      return { top: u * 0.03, right: u * 0.1, bottom: u * 0.03, left: u * 0.1 };
    },
    drawBack: (ctx, t, inner) => {
      const u = unit(inner);
      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(0, 0, t.w, t.h);
      const holeW = u * 0.04;
      const holeH = u * 0.055;
      const pitch = u * 0.1;
      ctx.fillStyle = '#efe9d8';
      for (let y = pitch / 2; y < t.h - holeH; y += pitch) {
        roundRectPath(ctx, (inner.x - holeW) / 2, y, holeW, holeH, holeW * 0.25);
        ctx.fill();
        roundRectPath(ctx, inner.x + inner.w + (inner.x - holeW) / 2, y, holeW, holeH, holeW * 0.25);
        ctx.fill();
      }
    },
  },
  {
    id: 'gilded',
    label: 'Gilded',
    padding: (w, h) => even(Math.min(w, h) * 0.05),
    drawBack: (ctx, t) => {
      const g = ctx.createLinearGradient(0, 0, t.w, t.h);
      g.addColorStop(0, '#7a5a12');
      g.addColorStop(0.25, '#f4d36b');
      g.addColorStop(0.5, '#a67c1f');
      g.addColorStop(0.75, '#f9e29a');
      g.addColorStop(1, '#6b4b0c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, t.w, t.h);
    },
    drawFront: (ctx, t, inner) => {
      const u = unit(inner);
      ctx.strokeStyle = '#4a3408';
      ctx.lineWidth = u * 0.006;
      ctx.strokeRect(inner.x - ctx.lineWidth / 2, inner.y - ctx.lineWidth / 2, inner.w + ctx.lineWidth, inner.h + ctx.lineWidth);
      ctx.strokeStyle = 'rgba(255,245,200,0.7)';
      ctx.lineWidth = u * 0.003;
      ctx.strokeRect(u * 0.012, u * 0.012, t.w - u * 0.024, t.h - u * 0.024);
    },
  },
  {
    id: 'neon',
    label: 'Neon',
    padding: (w, h) => even(Math.min(w, h) * 0.05),
    drawBack: (ctx, t) => {
      ctx.fillStyle = '#07060f';
      ctx.fillRect(0, 0, t.w, t.h);
    },
    drawFront: (ctx, t, inner) => {
      const u = unit(inner);
      ctx.save();
      ctx.lineWidth = u * 0.006;
      ctx.shadowBlur = u * 0.025;
      ctx.shadowColor = '#ff3df2';
      ctx.strokeStyle = '#ff9af7';
      const o = u * 0.014;
      ctx.strokeRect(inner.x - o, inner.y - o, inner.w + o * 2, inner.h + o * 2);
      ctx.shadowColor = '#3df2ff';
      ctx.strokeStyle = '#a5fbff';
      const e = u * 0.024;
      ctx.strokeRect(e, e, t.w - e * 2, t.h - e * 2);
      ctx.restore();
    },
  },
];

export const getOuterFrame = (id: OuterFrameId) => OUTER_FRAMES.find((f) => f.id === id) ?? OUTER_FRAMES[0];
