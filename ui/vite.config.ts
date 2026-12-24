import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import packageJson from './package.json' with { type: 'json' };

const EXTERNAL_PACKAGES = [
  ...Object.keys(packageJson.dependencies),
  ...Object.keys(packageJson.peerDependencies),
];

/** Builds the package. The app that uses it installs the external packages. */
export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: true,
    // The first versions with everything the styles use, such as light-dark().
    target: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    lib: {
      entry: 'src/public.ts',
      formats: ['es'],
      fileName: 'filegrove',
      cssFileName: 'filegrove',
    },
    rolldownOptions: {
      external: (id) =>
        EXTERNAL_PACKAGES.some(
          (name) => id === name || id.startsWith(`${name}/`),
        ),
      // Frameworks with server components need to know this runs in browsers.
      output: { banner: "'use client';" },
    },
  },
});
