import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { BROWSER_TARGET, CSS_FILE_NAME } from './vite.config.js';

/** Builds one script with everything inside, for apps without React. */
export default defineConfig({
  plugins: [react()],
  // Browsers do not have it, and React asks for it.
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    // The licences of the packages inside ask to come along with their code.
    license: { fileName: 'filegrove-mount-licenses.md' },
    target: BROWSER_TARGET,
    lib: {
      entry: 'src/mount.ts',
      formats: ['es'],
      fileName: 'filegrove-mount',
      cssFileName: CSS_FILE_NAME,
    },
  },
});
