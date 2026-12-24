import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['src/**/*.spec.ts'],
          // Nest loads this in the app. Unit tests import decorated classes alone.
          setupFiles: ['reflect-metadata'],
        },
      },
      {
        test: {
          name: 'e2e',
          include: ['test/**/*.e2e-spec.ts'],
          globalSetup: [
            'test/setups/database.setup.ts',
            'test/setups/storage.setup.ts',
          ],
          // The files run in parallel on one database, so a busy machine is slow.
          testTimeout: 20_000,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});
