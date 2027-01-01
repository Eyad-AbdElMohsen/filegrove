import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { ARABIC } from '../../src/messages/arabic.js';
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

/** The browser names a calculated colour in its own way, so this paints it. */
function getPaintedText(locator: Locator): Promise<string> {
  return locator.evaluate((element) => {
    const context = document.createElement('canvas').getContext('2d');

    if (!context) {
      throw new Error('There is no canvas');
    }

    context.fillStyle = getComputedStyle(element).color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;

    return `rgb(${[red, green, blue].join(', ')})`;
  });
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
  expect(await getStyle(page, '#english h2', 'color')).toBe('rgb(14, 17, 22)');
  expect(await getStyle(page, '#host-button', 'background-color')).toBe(
    'rgb(255, 0, 0)',
  );
  expect(await getStyle(page, 'html', 'direction')).toBe('ltr');
});

test('keeps its layout when the app styles plain elements', async ({
  page,
}) => {
  await page.goto('/');

  const nav = page.locator('#english nav').first();
  await expect(nav).toHaveCSS('display', 'block');
  await expect(nav).toHaveCSS('position', 'static');
  await expect(page.locator('#english input[multiple]').first()).toBeHidden();
});

for (const [accent, text] of [
  ['#0f766e', 'rgb(255, 255, 255)'],
  ['#facc15', 'rgb(0, 0, 0)'],
  // Close to the middle, where the lightness of a colour is not enough.
  ['#4b69ff', 'rgb(0, 0, 0)'],
] as const) {
  test(`writes readable text on the accent ${accent}, light and dark`, async ({
    page,
  }) => {
    await page.goto('/');
    await page.addStyleTag({ content: `:root { --fg-accent: ${accent} }` });

    const light = page.getByRole('button', { exact: true, name: 'Upload' });
    const dark = page.getByRole('button', { exact: true, name: ARABIC.upload });
    expect(await getPaintedText(light)).toBe(text);
    expect(await getPaintedText(dark)).toBe(text);
  });
}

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
    'rgb(14, 17, 22)',
  );
  await page.getByRole('button', { name: 'Starred' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Starred');

  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#files')).toBeEmpty();
});

test('comes with the licences of the packages inside the script', async () => {
  const licences = await readFile(
    path.join(
      import.meta.dirname,
      'node_modules/@filegrove/react/dist/filegrove-mount-licenses.md',
    ),
    'utf8',
  );

  expect(licences).toContain('## react - ');
  expect(licences).toContain('## react-aria - ');
  expect(licences).toContain('Permission is hereby granted');
});

test('comes with the guide for AI assistants', () => {
  const guide = path.join(
    import.meta.dirname,
    'node_modules/@filegrove/react/filegrove-for-ai.md',
  );

  expect(existsSync(guide)).toBe(true);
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
