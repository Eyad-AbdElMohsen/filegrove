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
          globalSetup: ['test/setups/database.setup.ts'],
          hookTimeout: 60_000,
          // The files share one database, so they run one after another.
          fileParallelism: false,
        },
      },
    ],
  },
});
