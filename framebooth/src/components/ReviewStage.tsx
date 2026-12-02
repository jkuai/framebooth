import { useDeferredValue, useMemo, useState } from 'react';
import { useBooth } from '../state/BoothContext';
import { composePhoto } from '../lib/compose';
import { downloadCanvas } from '../lib/download';
import { FinalPreview } from './FinalPreview';
import { EditorPanel } from './EditorPanel';

export function ReviewStage() {
  const { state, dispatch } = useBooth();
  const { frames, backgroundPhoto, backgroundPhotoEnabled, size, hue, background, outerFrame } = state;
  const composedBackgroundPhoto = backgroundPhotoEnabled ? backgroundPhoto : null;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Deferred so dragging the hue slider stays smooth while the pixels catch up.
  const deferredHue = useDeferredValue(hue);
  const result = useMemo(
    () => composePhoto({ width: size.w, height: size.h, frames, backgroundPhoto: composedBackgroundPhoto, hue: deferredHue, background, outerFrame }),
    [size, frames, composedBackgroundPhoto, deferredHue, background, outerFrame],
  );

  const download = () => {
    const full = composePhoto({ width: size.w, height: size.h, frames, backgroundPhoto: composedBackgroundPhoto, hue, background, outerFrame });
    downloadCanvas(full.canvas);
  };

  return (
    <section className="review">
      <FinalPreview
        result={result}
        frames={frames}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onRetake={(id) => dispatch({ type: 'BEGIN_RETAKE', id })}
      />
      <EditorPanel
        hue={hue}
        background={background}
        outerFrame={outerFrame}
        onHue={(h) => dispatch({ type: 'SET_HUE', hue: h })}
        onBackground={(b) => dispatch({ type: 'SET_BACKGROUND', background: b })}
        onOuterFrame={(f) => dispatch({ type: 'SET_OUTER_FRAME', outerFrame: f })}
        backgroundPhotoEnabled={backgroundPhotoEnabled}
        onBackgroundPhotoEnabled={(enabled) => dispatch({ type: 'SET_BACKGROUND_PHOTO_ENABLED', enabled })}
        onRetakeBackground={() => dispatch({ type: 'BEGIN_BACKGROUND_RETAKE' })}
        onDownload={download}
        onReset={() => dispatch({ type: 'RESET' })}
      />
    </section>
  );
}
