import { useEffect, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useMedia } from '../media/MediaContext';
import { RETRO_CSS_FILTER } from '../lib/retro';

interface Props {
  videoRef: RefObject<HTMLVideoElement>;
  /** Overlay content. Its coordinate space is 0–100% of the (mirrored) camera view. */
  children?: ReactNode;
}

/**
 * Mirrored, retro-filtered live camera. The container always matches the
 * video's aspect ratio, so normalised overlay coordinates map 1:1 to video pixels.
 */
export function CameraView({ videoRef, children }: Props) {
  const { stream } = useMedia();
  const [aspect, setAspect] = useState(16 / 9);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.srcObject = stream;
    if (stream) v.play().catch(() => {});
  }, [stream, videoRef]);

  return (
    <div className="camera" style={{ '--aspect': aspect } as CSSProperties}>
      <video
        ref={videoRef}
        className="camera__video"
        style={{ filter: RETRO_CSS_FILTER }}
        autoPlay
        playsInline
        muted
        onLoadedMetadata={(e) => {
          const v = e.currentTarget;
          if (v.videoWidth) setAspect(v.videoWidth / v.videoHeight);
        }}
      />
      <div className="camera__grain" aria-hidden />
      <div className="camera__vignette" aria-hidden />
      <div className="camera__overlay">{children}</div>
    </div>
  );
}
