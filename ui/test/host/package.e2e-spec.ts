import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const HEADERS = { 'Access-Control-Allow-Origin': '*' };

test.beforeEach(async ({ page }) => {
  await page.route('https://files.test/v1/me', async (route) => {
    const token = route.request().headers().authorization;

    await route.fulfill({
      headers: HEADERS,
      json: {
        externalId: '1',
        name: token === 'Bearer token-ali' ? 'Ali' : 'Mona',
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

  await expect(page.locator('#english')).toContainText('Signed in as Mona');
  await expect(page.locator('#arabic')).toContainText('Ali');
  await expect(page.locator('#host-text')).toHaveText('data of the host');
  await expect(page.locator('#arabic [dir]')).toHaveAttribute('dir', 'rtl');
});

test('takes the colours of the app and changes nothing outside', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#english')).toContainText('Mona');
  await expect(page.locator('#arabic')).toContainText('Ali');

  const drive = '[data-theme]';
  expect(await getStyle(page, `#arabic ${drive}`, 'background-color')).toBe(
    'rgb(1, 2, 3)',
  );
  expect(await getStyle(page, `#english ${drive}`, 'background-color')).toBe(
    'rgb(255, 255, 255)',
  );
  expect(await getStyle(page, '#english section p', 'color')).toBe(
    'rgb(28, 31, 35)',
  );
  expect(await getStyle(page, '#host-button', 'background-color')).toBe(
    'rgb(255, 0, 0)',
  );
  expect(await getStyle(page, 'html', 'direction')).toBe('ltr');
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
