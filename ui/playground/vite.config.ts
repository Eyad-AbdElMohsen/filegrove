import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { filegroveRoute } from './server/filegrove-route.plugin.js';
import { FILEGROVE_URL } from './server/filegrove-url.constant.js';

export default defineConfig({
  root: import.meta.dirname,
  define: { FILEGROVE_URL: JSON.stringify(FILEGROVE_URL) },
  plugins: [react(), filegroveRoute()],
  server: { port: 5173, strictPort: true },
});
