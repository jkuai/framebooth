import { useEffect, useRef, useState } from 'react';
import { useBooth } from '../state/BoothContext';
import { snapFrame } from '../lib/capture';
import { sleep } from '../lib/utils';
import { CameraView } from './CameraView';
import { FrameBox } from './FrameBox';
import { PhotoCanvas } from './PhotoCanvas';
import { Countdown } from './Countdown';

const COUNTDOWN_FROM = 3;
const BETWEEN_SHOTS_MS = 900;

export function CaptureStage() {
  const { state, dispatch } = useBooth();
  const { frames, retakeId } = state;
  const videoRef = useRef<HTMLVideoElement>(null);
  const alive = useRef(true);

  // Order is fixed on mount: newest frame first, or just the one being retaken.
  const [targetIds] = useState(() =>
    retakeId ? [retakeId] : [...frames].reverse().map((f) => f.id),
  );
  const [activeId, setActiveId] = useState<string | null>(targetIds[0] ?? null);
  const [captured, setCaptured] = useState<string[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  const run = async () => {
    const video = videoRef.current;
    if (!video || running) return;
    setRunning(true);

    for (const id of targetIds) {
      setActiveId(id);
      for (let n = COUNTDOWN_FROM; n >= 1; n--) {
        setCount(n);
        await sleep(900);
        if (!alive.current) return;
      }
      setCount(null);

      const frame = frames.find((f) => f.id === id);
      if (frame) {
        dispatch({ type: 'SET_PHOTO', id, photo: snapFrame(video, frame.rect) });
        setCaptured((c) => [...c, id]);
      }
      setFlash(true);
      setTimeout(() => setFlash(false), 160);
      await sleep(BETWEEN_SHOTS_MS);
      if (!alive.current) return;
    }
    dispatch({ type: 'FINISH_CAPTURE' });
  };

  const activeNumber = frames.findIndex((f) => f.id === activeId) + 1;

  return (
    <section className="stage">
      <p className="stage__hint">
        {running
          ? `Frame ${activeNumber} of ${frames.length}`
          : retakeId
            ? 'Get ready to retake this frame.'
            : `${targetIds.length} frames. We start with the one you drew last.`}
      </p>

      <CameraView videoRef={videoRef}>
        {frames.map((f, i) => {
          const isActive = f.id === activeId;
          // The active frame stays live until its new photo has been taken.
          const showPhoto = !!f.photo && !(isActive && !captured.includes(f.id));
          return (
            <FrameBox
              key={f.id}
              rect={f.rect}
              label={i + 1}
              variant={isActive && !captured.includes(f.id) ? 'active' : showPhoto ? 'done' : 'placed'}
            >
              {showPhoto && f.photo && <PhotoCanvas source={f.photo} />}
            </FrameBox>
          );
        })}
        {count !== null && <Countdown value={count} />}
        <div className={`flash ${flash ? 'flash--on' : ''}`} aria-hidden />
      </CameraView>

      {!running && (
        <div className="row">
          {retakeId && <button className="btn" onClick={() => dispatch({ type: 'FINISH_CAPTURE' })}>Cancel</button>}
          <button className="btn btn--primary" onClick={run}>
            {retakeId ? 'Retake photo' : 'Start the countdown'}
          </button>
        </div>
      )}
    </section>
  );
}
