import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.spec.{ts,tsx}'],
    setupFiles: ['test/setups/component.setup.ts'],
    restoreMocks: true,
    // A busy computer needs more than the usual second for a whole drive.
    expect: { poll: { timeout: 5000 } },
    testTimeout: 20_000,
  },
});
