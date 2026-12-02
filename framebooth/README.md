# Framebooth

React + TypeScript + Vite + MediaPipe Hand Landmarker.

```bash
npm install
npm run dev
```

Camera access requires HTTPS or `localhost`.

## Where to change things
- **Hand gesture:** `src/gestures/pinch.ts` (swap in a different `GestureInterpreter`)
- **Retro look:** `src/lib/retro.ts` (keep `RETRO_CSS_FILTER` and `renderRetro()` in sync)
- **Capture flow:** `src/components/CaptureStage.tsx` (the full-view background is captured before drawn frames)
- **Photo composition:** `src/lib/compose.ts` (the background photo is layered beneath drawn frames)
- **Outer frames / backgrounds:** `src/lib/outerFrames.ts`, `src/lib/backgrounds.ts`
- **Styling:** `src/styles/global.css`
