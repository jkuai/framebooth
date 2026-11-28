import { useBooth } from '../state/BoothContext';

export function LandingPage() {
  const { dispatch } = useBooth();
  return (
    <section className="landing">
      <h1 className="landing__title">Framebooth</h1>
      <p className="landing__tagline">One photo. As many frames inside it as you can draw.</p>
      <button className="btn btn--primary" onClick={() => dispatch({ type: 'START' })}>
        Start taking a photo
      </button>
    </section>
  );
}
