import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { tokenPlugin } from './server/token.plugin.js';

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tokenPlugin()],
  server: { port: 5173, strictPort: true },
});
