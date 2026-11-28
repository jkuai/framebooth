import { useEffect, useRef } from 'react';

/** Displays a captured HTMLCanvasElement, stretched to fill its parent. */
export function PhotoCanvas({ source }: { source: HTMLCanvasElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.width = source.width;
    c.height = source.height;
    c.getContext('2d')!.drawImage(source, 0, 0);
  }, [source]);
  return <canvas ref={ref} className="photo-canvas" />;
}
