import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Camera access needs HTTPS or localhost. For testing on a phone on your
// network, use `vite --host` together with a local HTTPS plugin or a tunnel.
export default defineConfig({
  plugins: [react()],
});
