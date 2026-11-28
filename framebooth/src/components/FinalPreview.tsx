import { useEffect, useRef } from 'react';
import type { ComposeResult } from '../lib/compose';
import { toPercentStyle } from '../lib/geometry';
import type { BoothFrame } from '../types';
import { FrameBox } from './FrameBox';

interface Props {
  result: ComposeResult;
  frames: BoothFrame[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onRetake: (id: string) => void;
}

/** The composed image, with a clickable hotspot over each frame. */
export function FinalPreview({ result, frames, selectedId, onSelect, onRetake }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { canvas, inner } = result;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = canvas.width;
    c.height = canvas.height;
    c.getContext('2d')!.drawImage(canvas, 0, 0);
  }, [canvas]);

  return (
    <div
      className="final"
      style={{ aspectRatio: `${canvas.width} / ${canvas.height}` }}
      onClick={() => onSelect(null)}
    >
      <canvas ref={ref} className="final__canvas" />
      {/* Hotspots live in the same coordinate space as the photo area. */}
      <div className="final__hotspots" style={toPercentStyle(inner)}>
        {frames.map((f, i) => (
          <FrameBox
            key={f.id}
            rect={f.rect}
            label={i + 1}
            variant={f.id === selectedId ? 'selected' : 'hotspot'}
            onClick={() => onSelect(f.id === selectedId ? null : f.id)}
          >
            {f.id === selectedId && (
              <span
                role="button"
                tabIndex={0}
                className="retake-btn"
                onClick={(e) => { e.stopPropagation(); onRetake(f.id); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onRetake(f.id); } }}
              >
                Retake
              </span>
            )}
          </FrameBox>
        ))}
      </div>
    </div>
  );
}
