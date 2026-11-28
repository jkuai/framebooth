import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode,
} from 'react';
import type { HandLandmarker } from '@mediapipe/tasks-vision';
import { createHandLandmarker } from './handLandmarker';

interface MediaValue {
  stream: MediaStream | null;
  /** null when the model failed to load: the app falls back to touch/mouse only. */
  landmarker: HandLandmarker | null;
  error: string | null;
  /** Starts the camera and loads the hand model in parallel. Safe to call repeatedly. */
  init: () => Promise<boolean>;
  stop: () => void;
}

const MediaContext = createContext<MediaValue | null>(null);

function describeError(e: unknown): string {
  if (e instanceof DOMException) {
    if (e.name === 'NotAllowedError') return 'Camera permission was denied. Allow camera access and try again.';
    if (e.name === 'NotFoundError') return 'No camera was found on this device.';
  }
  return e instanceof Error ? e.message : 'Something went wrong starting the camera.';
}

export function MediaProvider({ children }: { children: ReactNode }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [landmarker, setLandmarker] = useState<HandLandmarker | null>(null);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const initRef = useRef<Promise<boolean> | null>(null);

  const init = useCallback(() => {
    if (initRef.current) return initRef.current;
    const promise = (async () => {
      try {
        setError(null);
        const [s, lm] = await Promise.all([
          navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false,
          }),
          landmarkerRef.current
            ? Promise.resolve(landmarkerRef.current)
            : createHandLandmarker().catch((e) => {
                console.warn('Hand tracking unavailable, using touch only.', e);
                return null;
              }),
        ]);
        streamRef.current = s;
        landmarkerRef.current = lm;
        setStream(s);
        setLandmarker(lm);
        return true;
      } catch (e) {
        setError(describeError(e));
        initRef.current = null;
        return false;
      }
    })();
    initRef.current = promise;
    return promise;
  }, []);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    initRef.current = null;
    setStream(null);
  }, []);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    landmarkerRef.current?.close();
  }, []);

  const value = useMemo(() => ({ stream, landmarker, error, init, stop }), [stream, landmarker, error, init, stop]);
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export function useMedia(): MediaValue {
  const ctx = useContext(MediaContext);
  if (!ctx) throw new Error('useMedia must be used inside <MediaProvider>');
  return ctx;
}
