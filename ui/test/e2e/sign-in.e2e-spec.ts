import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('shows the user of a real core', async ({ page }) => {
  const name = `user-${randomUUID()}`;

  await page.goto(`/?user=${name}`);

  await expect(page.getByText(`Signed in as ${name}`)).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .include('[data-theme]')
    .analyze();
  expect(violations).toEqual([]);
});
