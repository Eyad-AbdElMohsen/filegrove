import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createUserClient } from './support/create-user-client.js';

test('keeps the view and the order after a reload', async ({ page }) => {
  const { drive, userName } = createUserClient();
  await Promise.all(
    ['A 2', 'A 10'].map((name) => drive.folders.create({ name })),
  );
  await page.goto(`/?user=${userName}`);

  await page.getByRole('radio', { name: 'Grid' }).click();
  await page.getByRole('button', { name: 'Sort by' }).click();
  const { violations } = await new AxeBuilder({ page })
    .include('[data-theme]')
    .analyze();
  expect(violations).toEqual([]);
  await page.getByRole('menuitemradio', { name: 'Name' }).click();
  await page.getByRole('button', { name: 'Sort by' }).click();
  await page.getByRole('menuitemradio', { name: 'Descending' }).click();
  await expect(page.getByRole('row')).toHaveText([/A 10/, /A 2/]);

  await page.reload();

  await expect(page.getByRole('radio', { name: 'Grid' })).toBeChecked();
  await expect(page.getByRole('row')).toHaveText([/A 10/, /A 2/]);
});
