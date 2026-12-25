import path from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { createFile } from '../mocks/create-node.js';
import { MONA_SESSION } from '../mocks/users.constant.js';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

test.beforeEach(async ({ page }) => {
  // The backend of the app. The Arabic drive signs in as someone else.
  await page.route('**/api/filegrove', async (route) => {
    const userId = route.request().headers()['x-user'] ?? 'mona';

    await route.fulfill({
      json: { ...MONA_SESSION, token: `token-${userId}`, userId },
    });
  });
  await page.route('https://files.test/v1/**', async (route) => {
    const isAli =
      route.request().headers().authorization === 'Bearer token-ali';
    const { pathname } = new URL(route.request().url());
    const file = createFile({ name: isAli ? 'ali.pdf' : 'mona.pdf' });

    await route.fulfill({
      headers: HEADERS,
      json: {
        items: pathname === '/v1/nodes' ? [file] : [],
        nextCursor: null,
      },
    });
  });
});

function getStyle(
  page: Page,
  selector: string,
  property: string,
): Promise<string> {
  return page
    .locator(selector)
    .evaluate(
      (element, name) => getComputedStyle(element).getPropertyValue(name),
      property,
    );
}

test('keeps two drives and the app apart', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#english')).toContainText('mona.pdf');
  await expect(page.locator('#arabic')).toContainText('ali.pdf');
  await expect(page.locator('#host-text')).toHaveText('data of the host');
  await expect(page.locator('#arabic [dir]')).toHaveAttribute('dir', 'rtl');
});

test('takes the colours of the app and changes nothing outside', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#english')).toContainText('mona.pdf');
  await expect(page.locator('#arabic')).toContainText('ali.pdf');

  const drive = '[data-theme]';
  expect(await getStyle(page, `#arabic ${drive}`, 'background-color')).toBe(
    'rgb(1, 2, 3)',
  );
  expect(await getStyle(page, `#english ${drive}`, 'background-color')).toBe(
    'rgb(255, 255, 255)',
  );
  expect(await getStyle(page, '#english h2', 'color')).toBe('rgb(28, 31, 35)');
  expect(await getStyle(page, '#host-button', 'background-color')).toBe(
    'rgb(255, 0, 0)',
  );
  expect(await getStyle(page, 'html', 'direction')).toBe('ltr');
});

test('works as one script in an app without React', async ({ page }) => {
  await page.route('**/plain.html', (route) =>
    route.fulfill({ path: 'test/host/plain.html' }),
  );
  await page.route('**/files/*', (route) =>
    route.fulfill({
      path: path.join(
        'test/host/node_modules/@filegrove/react/dist',
        path.basename(route.request().url()),
      ),
    }),
  );
  await page.goto('/plain.html');

  await expect(page.locator('#files')).toContainText('mona.pdf');
  expect(await getStyle(page, '[data-theme] h2', 'color')).toBe(
    'rgb(28, 31, 35)',
  );
  await page.getByRole('button', { name: 'Starred' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Starred');

  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#files')).toBeEmpty();
});

test('opens the actions of a file without an error on the page', async ({
  page,
}) => {
  // Development servers cover the page when a menu keeps changing its size.
  await page.addInitScript(() => {
    window.addEventListener('error', ({ message }) => {
      document.documentElement.dataset.error = message;
    });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Actions for mona.pdf' }).click();
  await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();

  await expect(page.locator('html')).not.toHaveAttribute('data-error');
});

test('leaves without a trace', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', ({ message }) => errors.push(message));
  await page.goto('/');
  await page.locator('#arabic [dir]').waitFor();

  await page.locator('#host-button').click();

  await expect(page.locator('[data-theme]')).toHaveCount(0);
  await expect(page.locator('body > *:not(#root):not(script)')).toHaveCount(0);
  expect(errors).toEqual([]);
});
