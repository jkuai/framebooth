import type { CSSProperties } from 'react';
import { BACKGROUNDS } from '../lib/backgrounds';
import { OUTER_FRAMES } from '../lib/outerFrames';
import type { BackgroundId, OuterFrameId } from '../types';

interface Props {
  hue: number;
  background: BackgroundId;
  outerFrame: OuterFrameId;
  backgroundPhotoEnabled: boolean;
  onHue: (hue: number) => void;
  onBackground: (id: BackgroundId) => void;
  onOuterFrame: (id: OuterFrameId) => void;
  onBackgroundPhotoEnabled: (enabled: boolean) => void;
  onRetakeBackground: () => void;
  onDownload: () => void;
  onReset: () => void;
}

export function EditorPanel(p: Props) {
  return (
    <aside className="editor">
      <div className="editor__group">
        <label htmlFor="hue">Hue ({p.hue > 0 ? '+' : ''}{p.hue}°)</label>
        <input id="hue" type="range" min={-90} max={90} step={1} value={p.hue} onChange={(e) => p.onHue(Number(e.target.value))} />
        <button className="btn btn--small" onClick={() => p.onHue(0)} disabled={p.hue === 0}>Reset hue</button>
      </div>

      <div className="editor__group">
        <span className="editor__label">Background</span>
        <button
          className="btn btn--small"
          onClick={() => p.onBackgroundPhotoEnabled(!p.backgroundPhotoEnabled)}
          aria-pressed={p.backgroundPhotoEnabled}
        >
          {p.backgroundPhotoEnabled ? 'Use color background' : 'Use camera photo background'}
        </button>
        <div className="swatches">
          {BACKGROUNDS.map((b) => (
            <button
              key={b.id}
              className={`swatch ${p.background === b.id ? 'is-on' : ''}`}
              style={{ '--a': b.stops[0], '--b': b.stops[1] } as CSSProperties}
              onClick={() => p.onBackground(b.id)}
              aria-label={b.label}
              aria-pressed={p.background === b.id}
              title={b.label}
            />
          ))}
        </div>
      </div>

      <div className="editor__group">
        <span className="editor__label">Frame</span>
        <div className="chips">
          {OUTER_FRAMES.map((f) => (
            <button
              key={f.id}
              className={`chip ${p.outerFrame === f.id ? 'is-on' : ''}`}
              onClick={() => p.onOuterFrame(f.id)}
              aria-pressed={p.outerFrame === f.id}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <p className="editor__tip">Tap a frame in the photo to retake it, or retake the full-view background photo below.</p>

      <div className="editor__actions">
        <button className="btn" onClick={p.onRetakeBackground}>Retake background photo</button>
        <button className="btn btn--primary" onClick={p.onDownload}>Download image</button>
        <button className="btn" onClick={p.onReset}>Start over</button>
      </div>
    </aside>
  );
}
