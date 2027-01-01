import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { BROWSER_TARGET } from './vite.config.js';

/** Builds the page for links that core serves at `/shared`. */
export default defineConfig({
  root: path.join(import.meta.dirname, 'shared-page'),
  // Core can have a path of its own, such as `https://example.com/files`.
  base: './',
  plugins: [react()],
  build: {
    // The page at `/shared` finds its files in `/shared/`.
    assetsDir: 'shared',
    // The rules of core for this page allow no inline content.
    assetsInlineLimit: 0,
    emptyOutDir: true,
    // The licences of the packages inside ask to come along with their code.
    license: true,
    modulePreload: { polyfill: false },
    outDir: path.join(import.meta.dirname, 'dist-shared'),
    target: BROWSER_TARGET,
  },
});
