import { expect, test } from '@playwright/test';
import { createUserClient } from './support/create-user-client.js';

test('restores everything in the trash, and deletes it forever', async ({
  page,
}) => {
  const { drive, userName } = createUserClient();
  const work = await drive.folders.create({ name: 'Work' });
  const plans = await drive.folders.create({
    name: 'Plans',
    parentId: work.id,
  });
  // A folder that was in the trash before the one around it.
  await drive.nodes.trash([plans.id]);
  await drive.nodes.trash([work.id]);
  await page.goto(`/?user=${userName}`);
  await page.getByRole('button', { name: 'Trash' }).click();
  await expect(page.getByRole('row', { name: 'Plans' })).toBeVisible();

  await page.getByRole('button', { name: 'Restore all' }).click();
  await expect(page.getByText('The trash is empty.')).toBeVisible();
  expect((await drive.nodes.list({ parentId: work.id })).items).toHaveLength(1);

  await drive.nodes.trash([plans.id]);
  await drive.nodes.trash([work.id]);
  await page.reload();
  await page.getByRole('button', { name: 'Trash' }).click();
  await page.getByRole('button', { name: 'Empty trash' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Empty trash' })
    .click();

  await expect(page.getByText('The trash is empty.')).toBeVisible();
  expect((await drive.nodes.list()).items).toEqual([]);
  expect((await drive.nodes.list({ section: 'trash' })).items).toEqual([]);
});
