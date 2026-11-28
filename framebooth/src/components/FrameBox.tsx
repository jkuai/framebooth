import type { ReactNode } from 'react';
import { toPercentStyle } from '../lib/geometry';
import type { Rect } from '../types';

export type FrameVariant = 'draft' | 'placed' | 'active' | 'done' | 'hotspot' | 'selected';

interface Props {
  rect: Rect;
  variant: FrameVariant;
  label?: number | string;
  onClick?: () => void;
  children?: ReactNode;
}

/** A rectangle positioned by percentage inside any relatively-positioned parent. */
export function FrameBox({ rect, variant, label, onClick, children }: Props) {
  return (
    <div
      className={`frame-box frame-box--${variant}`}
      style={toPercentStyle(rect)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Frame ${label ?? ''}` : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
    >
      {children}
      {label !== undefined && <span className="frame-box__badge">{label}</span>}
    </div>
  );
}
