import { useEffect, useRef, useState, type RefObject } from 'react';
import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { createPinchInterpreter, type GestureInterpreter } from '../gestures/pinch';
import type { HandPointer } from '../types';

/** Runs hand detection on the video each new frame and returns the interpreted pointer. */
export function useHandPointer(
  videoRef: RefObject<HTMLVideoElement>,
  landmarker: HandLandmarker | null,
  enabled = true,
  createInterpreter: () => GestureInterpreter = createPinchInterpreter,
): HandPointer | null {
  const [pointer, setPointer] = useState<HandPointer | null>(null);
  const factory = useRef(createInterpreter);
  factory.current = createInterpreter;

  useEffect(() => {
    if (!enabled || !landmarker) return;
    const interpret = factory.current();
    let raf = 0;
    let lastTime = -1;

    const loop = () => {
      const video = videoRef.current;
      if (video && video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime;
        try {
          const result = landmarker.detectForVideo(video, performance.now());
          const next = interpret(result.landmarks[0] ?? null);
          setPointer((prev) => (next === null && prev === null ? prev : next));
        } catch {
          /* a dropped frame is fine */
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      setPointer(null);
    };
  }, [landmarker, enabled, videoRef]);

  return pointer;
}
