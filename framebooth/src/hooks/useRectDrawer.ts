import { useCallback, useRef, useState } from 'react';
import { clamp01, isUsableRect, rectFromPoints } from '../lib/geometry';
import type { Point, Rect } from '../types';

/**
 * Input-agnostic rectangle drawing. Touch/mouse and hand gestures both call
 * start → move → end, so the drawing logic lives in exactly one place.
 */
export function useRectDrawer(onCommit: (rect: Rect) => void) {
  const [draft, setDraft] = useState<Rect | null>(null);
  const originRef = useRef<Point | null>(null);
  const draftRef = useRef<Rect | null>(null);
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;

  const update = useCallback((r: Rect | null) => {
    draftRef.current = r;
    setDraft(r);
  }, []);

  const start = useCallback((p: Point) => {
    const q = { x: clamp01(p.x), y: clamp01(p.y) };
    originRef.current = q;
    update(rectFromPoints(q, q));
  }, [update]);

  const move = useCallback((p: Point) => {
    if (!originRef.current) return;
    update(rectFromPoints(originRef.current, { x: clamp01(p.x), y: clamp01(p.y) }));
  }, [update]);

  const end = useCallback((commit = true) => {
    const r = draftRef.current;
    originRef.current = null;
    update(null);
    if (commit && r && isUsableRect(r)) commitRef.current(r);
  }, [update]);

  return { draft, start, move, end };
}
