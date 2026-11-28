import type { HandPointer } from '../types';

export function HandCursor({ pointer }: { pointer: HandPointer | null }) {
  if (!pointer) return null;
  return (
    <div
      className={`hand-cursor ${pointer.active ? 'hand-cursor--active' : ''}`}
      style={{ left: `${pointer.x * 100}%`, top: `${pointer.y * 100}%` }}
      aria-hidden
    />
  );
}
