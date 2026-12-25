import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { filegroveRoute } from './server/filegrove-route.plugin.js';

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), filegroveRoute()],
  server: { port: 5173, strictPort: true },
});
