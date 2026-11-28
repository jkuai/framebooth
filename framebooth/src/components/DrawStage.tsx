import { useEffect, useRef, type PointerEvent } from 'react';
import { useBooth } from '../state/BoothContext';
import { useMedia } from '../media/MediaContext';
import { useHandPointer } from '../hooks/useHandPointer';
import { useRectDrawer } from '../hooks/useRectDrawer';
import { MAX_FRAMES } from '../lib/geometry';
import { uid } from '../lib/utils';
import { CameraView } from './CameraView';
import { FrameBox } from './FrameBox';
import { HandCursor } from './HandCursor';

export function DrawStage() {
  const { state, dispatch } = useBooth();
  const { landmarker } = useMedia();
  const { frames } = state;
  const videoRef = useRef<HTMLVideoElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const wasActive = useRef(false);

  const drawer = useRectDrawer((rect) =>
    dispatch({ type: 'ADD_FRAME', frame: { id: uid(), rect, photo: null } }),
  );

  // ---- hand input: pinch = press, release = commit, losing the hand = cancel ----
  const pointer = useHandPointer(videoRef, landmarker);
  useEffect(() => {
    const active = !!pointer?.active;
    if (pointer && active && !wasActive.current) drawer.start(pointer);
    else if (pointer && active) drawer.move(pointer);
    else if (!active && wasActive.current) drawer.end(pointer !== null);
    wasActive.current = active;
  }, [pointer]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- touch / mouse input ----
  const toPoint = (e: PointerEvent) => {
    const r = layerRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  const finish = () => {
    const v = videoRef.current;
    dispatch({ type: 'FINISH_DRAWING', size: { w: v?.videoWidth || 1280, h: v?.videoHeight || 720 } });
  };

  return (
    <section className="stage">
      <p className="stage__hint">
        {landmarker
          ? 'Pinch thumb and index finger and drag to draw a frame, or draw with your finger on the screen.'
          : 'Drag on the screen to draw a frame.'}
      </p>

      <CameraView videoRef={videoRef}>
        <div
          ref={layerRef}
          className="draw-layer"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drawer.start(toPoint(e)); }}
          onPointerMove={(e) => drawer.move(toPoint(e))}
          onPointerUp={() => drawer.end(true)}
          onPointerCancel={() => drawer.end(false)}
        />
        {frames.map((f, i) => (
          <FrameBox key={f.id} rect={f.rect} variant="placed" label={i + 1} />
        ))}
        {drawer.draft && <FrameBox rect={drawer.draft} variant="draft" label={frames.length + 1} />}
        <HandCursor pointer={pointer} />
      </CameraView>

      <div className="row">
        <button className="btn" onClick={() => dispatch({ type: 'UNDO_FRAME' })} disabled={!frames.length}>Undo</button>
        <button className="btn" onClick={() => dispatch({ type: 'CLEAR_FRAMES' })} disabled={!frames.length}>Clear</button>
        <span className="stage__count">{frames.length}/{MAX_FRAMES} frames</span>
        <button className="btn btn--primary" onClick={finish} disabled={!frames.length}>Done drawing</button>
      </div>
    </section>
  );
}
