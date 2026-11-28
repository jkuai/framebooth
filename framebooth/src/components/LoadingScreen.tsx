import { useEffect, useState, type CSSProperties } from 'react';
import { useBooth } from '../state/BoothContext';
import { useMedia } from '../media/MediaContext';
import { sleep } from '../lib/utils';

const MESSAGES = [
  'Warming up the lens',
  'Teaching the camera about hands',
  'Developing the film',
  'Dusting off the flash',
];
const MIN_DURATION_MS = 2400; // keep the effect on screen long enough to enjoy

export function LoadingScreen() {
  const { dispatch } = useBooth();
  const { init, error } = useMedia();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [msg, setMsg] = useState(0);

  useEffect(() => {
    let alive = true;
    setFailed(false);
    (async () => {
      const [ok] = await Promise.all([init(), sleep(MIN_DURATION_MS)]);
      if (!alive) return;
      if (ok) dispatch({ type: 'READY' });
      else setFailed(true);
    })();
    return () => { alive = false; };
  }, [attempt, init, dispatch]);

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 900);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="loader">
      <div className="loader__tunnel" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} style={{ '--i': i } as CSSProperties} />
        ))}
      </div>
      <div className="loader__scanlines" aria-hidden />

      <div className="loader__content">
        <h1 className="glitch" data-text="Framebooth">Framebooth</h1>
        {failed ? (
          <>
            <p className="loader__error" role="alert">{error}</p>
            <div className="row">
              <button className="btn" onClick={() => dispatch({ type: 'RESET' })}>Back</button>
              <button className="btn btn--primary" onClick={() => setAttempt((a) => a + 1)}>Try again</button>
            </div>
          </>
        ) : (
          <>
            <p className="loader__msg" aria-live="polite">{MESSAGES[msg]}…</p>
            <div className="loader__bar"><i /></div>
          </>
        )}
      </div>
    </section>
  );
}
