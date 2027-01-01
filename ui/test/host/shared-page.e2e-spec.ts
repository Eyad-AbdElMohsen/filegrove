import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { createFile, createFolder } from '../mocks/create-node.js';

const BUILD_FOLDER = path.join(import.meta.dirname, '../../dist-shared');

const NODE_ID = '0198c0de-0000-7000-8000-000000000001';

/** As strict as core can be. React Aria sets some styles from the script. */
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
].join('; ');

/** Plays core, which can be at the root of its host or below a path. */
async function serveCore(page: Page, apiUrl: string): Promise<void> {
  await page.route(`${apiUrl}/**`, async (route) => {
    const requestPath = route.request().url().slice(apiUrl.length);

    if (requestPath === `/v1/public/nodes/${NODE_ID}`) {
      await route.fulfill({ json: createFolder({ name: 'Plans' }) });
    } else if (requestPath.startsWith('/v1/public/nodes/')) {
      await route.fulfill({
        json: { items: [createFile({ name: 'mona.pdf' })], nextCursor: null },
      });
    } else {
      const file = requestPath === '/shared' ? '/index.html' : requestPath;
      const filePath = path.join(BUILD_FOLDER, file);

      await route.fulfill(
        existsSync(filePath)
          ? {
              headers: { 'Content-Security-Policy': CONTENT_SECURITY_POLICY },
              path: filePath,
            }
          : { status: 404 },
      );
    }
  });
}

for (const apiUrl of ['https://files.test', 'https://company.test/files']) {
  test(`shows a link at ${apiUrl}/shared with strict rules`, async ({
    page,
  }) => {
    const problems: string[] = [];
    page.on('console', (message) => problems.push(message.text()));
    page.on('pageerror', (error) => problems.push(error.message));
    await serveCore(page, apiUrl);

    await page.goto(`${apiUrl}/shared#node=${NODE_ID}`);

    await expect(page.getByRole('heading', { name: 'Plans' })).toBeVisible();
    await expect(page.getByText('mona.pdf')).toBeVisible();
    expect(problems).toEqual([]);
  });
}

test('comes with the licences of the packages inside', async () => {
  const licences = await readFile(
    path.join(BUILD_FOLDER, '.vite/license.md'),
    'utf8',
  );

  expect(licences).toContain('## react - ');
  expect(licences).toContain('Permission is hereby granted');
});

test('speaks the language of the browser when it can', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'ar-EG' });
  const page = await context.newPage();
  await serveCore(page, 'https://files.test');

  await page.goto(`https://files.test/shared#node=${NODE_ID}`);

  await expect(page.locator('[lang="ar"]')).toContainText('mona.pdf');
  await context.close();
});
