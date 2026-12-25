import { defineConfig, devices } from '@playwright/test';

const PLAYGROUND_URL = 'http://localhost:5173';
const HOST_URL = 'http://localhost:5174';

const isPackageTest = process.argv.includes('package');

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: devices['Desktop Chrome'],
  projects: [
    // Needs a running core. No traces, because they would keep real tokens.
    {
      name: 'playground',
      testDir: 'test/e2e',
      testMatch: '**/*.e2e-spec.ts',
      use: { baseURL: PLAYGROUND_URL },
    },
    // What is released: the package inside another app, and the page that core
    // serves for links. Core is mocked.
    {
      name: 'package',
      testDir: 'test/host',
      testMatch: '*.e2e-spec.ts',
      use: { baseURL: HOST_URL },
    },
  ],
  webServer: isPackageTest
    ? { command: 'npm --prefix test/host run dev', url: HOST_URL }
    : {
        command: 'npm run dev',
        url: PLAYGROUND_URL,
        reuseExistingServer: !process.env.CI,
      },
});
