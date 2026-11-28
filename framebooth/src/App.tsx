import { useEffect } from 'react';
import { BoothProvider, useBooth } from './state/BoothContext';
import { MediaProvider, useMedia } from './media/MediaContext';
import { LandingPage } from './components/LandingPage';
import { LoadingScreen } from './components/LoadingScreen';
import { DrawStage } from './components/DrawStage';
import { CaptureStage } from './components/CaptureStage';
import { ReviewStage } from './components/ReviewStage';

function Stage() {
  const { state } = useBooth();
  const { stop } = useMedia();

  // Release the camera whenever we return to the landing page.
  useEffect(() => {
    if (state.phase === 'landing') stop();
  }, [state.phase, stop]);

  switch (state.phase) {
    case 'landing': return <LandingPage />;
    case 'loading': return <LoadingScreen />;
    case 'draw': return <DrawStage />;
    case 'capture': return <CaptureStage />;
    case 'review': return <ReviewStage />;
  }
}

export default function App() {
  return (
    <BoothProvider>
      <MediaProvider>
        <main className="app">
          <Stage />
        </main>
      </MediaProvider>
    </BoothProvider>
  );
}
