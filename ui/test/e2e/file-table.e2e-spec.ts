import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator } from '@playwright/test';
import type { ApiClient } from '../../src/api/types/api-client.type.js';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { createUserClient } from './support/create-user-client.js';

const FOLDER_COUNT = 500;

const PARALLEL_REQUESTS = 10;

async function createMixedFolders(api: ApiClient): Promise<void> {
  const names = Array.from({ length: FOLDER_COUNT }, (_, index) => {
    const number = String(index).padStart(3, '0');

    return index % 2 === 0 ? `Folder ${number}` : `${ARABIC.myFiles} ${number}`;
  });

  const waitingNames = names.values();

  async function createNext(): Promise<void> {
    const { value: name } = waitingNames.next();

    if (name !== undefined) {
      await api.POST('/v1/folders', { body: { name } });
      await createNext();
    }
  }

  await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, createNext));
}

for (const locale of ['en', 'ar'] as const) {
  test(`moves through 500 items with the keyboard (${locale})`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const { api, userName } = createUserClient();
    await createMixedFolders(api);
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const table = page.getByRole('grid');
    const getRow = (index: number): Locator =>
      table.locator(`[role=row][aria-rowindex="${String(index)}"]`);

    // Only rows in view are on the page, and later pages load on the way down.
    // The header is the first row.
    await getRow(2).click();
    await expect(async () => {
      await page.keyboard.press('Control+End');
      await expect(getRow(FOLDER_COUNT + 1).locator(':focus')).toBeInViewport({
        timeout: 200,
      });
    }).toPass({ timeout: 30_000 });
    expect(await table.getByRole('row').count()).toBeLessThan(50);

    await page.keyboard.press('Shift+ArrowUp');
    await expect(table.locator('[aria-selected=true]')).toHaveCount(2);

    // The checkbox is on the start side, so the way there depends on the language.
    await page.keyboard.press('Control+Home');
    await getRow(2).focus();
    await page.keyboard.press(locale === 'en' ? 'ArrowRight' : 'ArrowLeft');
    await expect(getRow(2).getByRole('checkbox')).toBeFocused();

    await getRow(2).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 2 })).toBeFocused();
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`has no accessibility errors (${locale}, ${colorScheme})`, async ({
      page,
    }) => {
      const { api, userName } = createUserClient();
      await api.POST('/v1/folders', { body: { name: 'Work' } });
      await page.emulateMedia({ colorScheme });
      await page.goto(`/?user=${userName}&locale=${locale}`);
      await page.getByRole('row', { name: 'Work' }).click();

      const { violations } = await new AxeBuilder({ page })
        .include('[data-theme]')
        .analyze();
      expect(violations).toEqual([]);
    });
  }
}

test('fits a narrow place, also with long names', async ({ page }) => {
  const { api, userName } = createUserClient();
  const name = 'long name '.repeat(20).trim();
  await api.POST('/v1/folders', { body: { name } });
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`/?user=${userName}`);

  await expect(page.getByRole('columnheader')).toHaveCount(3);
  await page.getByRole('row', { name }).dblclick();
  await expect(page.getByRole('heading', { name })).toBeFocused();

  const drive = page.getByRole('region', { name: 'Files' });
  const hiddenWidth = await drive.evaluate(
    ({ clientWidth, scrollWidth }) => scrollWidth - clientWidth,
  );
  expect(hiddenWidth).toBe(0);
});

test.describe('with a touch screen', () => {
  test.use({ hasTouch: true });

  test('selects by tapping once a selection has started', async ({ page }) => {
    const { api, userName } = createUserClient();
    await api.POST('/v1/folders', { body: { name: 'A' } });
    await api.POST('/v1/folders', { body: { name: 'B' } });
    await page.goto(`/?user=${userName}`);

    const first = page.getByRole('row', { name: 'Folder A' });
    await first.locator('label').tap();
    await page.getByRole('row', { name: 'Folder B' }).tap();
    await expect(page.getByText('2 selected')).toBeVisible();

    await page.getByRole('button', { name: 'Clear selection' }).tap();
    await first.tap();
    await expect(page.getByRole('heading', { name: 'A' })).toBeVisible();
  });
});
