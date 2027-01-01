import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createUserClient } from './support/create-user-client.js';
import { getRowName } from './support/get-row-name.js';

test('opens folders and takes items in the sidebar', async ({ page }) => {
  const { drive, userName } = createUserClient();
  const work = await drive.folders.create({ name: 'Work' });
  await drive.folders.create({ name: 'Plans', parentId: work.id });
  await drive.folders.create({ name: 'Loose' });
  await page.goto(`/?user=${userName}`);
  const tree = page.getByRole('navigation', { name: 'Folders' });

  await tree.getByRole('button', { name: 'Folders' }).click();
  await getRowName(page.getByRole('row', { name: 'Loose' })).dragTo(
    tree.getByRole('button', { name: 'Work', exact: true }),
  );
  await expect(page.getByRole('row', { name: 'Loose' })).toBeHidden();

  await tree.getByRole('button', { name: 'Folders in Work' }).click();
  await expect(
    tree.getByRole('button', { name: 'Loose' }).last(),
  ).toBeVisible();
  await tree.getByRole('button', { name: 'Plans', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Plans' })).toBeVisible();
  const { violations } = await new AxeBuilder({ page })
    .include('[data-theme]')
    .analyze();
  expect(violations).toEqual([]);

  // The browser keeps that the tree is shown.
  await page.reload();
  await expect(
    tree.getByRole('button', { name: 'Work', exact: true }),
  ).toBeVisible();
});
