import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { DriveClient } from '@filegrove/sdk';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { ENGLISH } from '../../src/i18n/constants/english.constant.js';
import { createUserClient } from './support/create-user-client.js';
import { uploadFile } from './support/upload-file.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

/** Creates `Work/Plans`, and `notes.txt` beside `Plans`. */
async function createSharedFolder(drive: DriveClient): Promise<string> {
  const { id: workId } = await drive.folders.create({ name: 'Work' });
  await drive.folders.create({ name: 'Plans', parentId: workId });
  await uploadFile(
    drive,
    { content: 'Hello', mimeType: 'text/plain', name: 'notes.txt' },
    workId,
  );

  return workId;
}

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`opens a link with a password and without downloads (${locale})`, async ({
    page,
  }) => {
    const { drive } = createUserClient();
    const nodeId = await createSharedFolder(drive);
    const link = await drive.links.create(nodeId, {
      allowDownload: false,
      password: 'secret',
    });
    await page.goto(`/shared.html?locale=${locale}#share=${link.token}`);

    await expect(page.getByLabel(texts.password)).toBeFocused();
    await page.keyboard.type('wrong');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('alert')).toHaveText(texts.wrongPassword);
    const form = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(form.violations).toEqual([]);

    await page.getByLabel(texts.password).fill('secret');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'notes.txt' }).press('Enter');
    const preview = page.getByRole('dialog', { name: 'notes.txt' });
    await expect(
      preview.frameLocator('iframe').getByText('Hello'),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: texts.actions.download }),
    ).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'notes.txt' })).toBeFocused();

    await page.getByRole('button', { name: 'Plans' }).press('Enter');
    await expect(page.getByText(texts.emptySharedFolder)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Plans' })).toBeFocused();
    await page.getByRole('button', { name: 'Work' }).press('Enter');
    await expect(
      page.getByRole('listitem').filter({ hasText: 'notes.txt' }),
    ).toBeVisible();
    const list = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(list.violations).toEqual([]);

    await drive.links.delete(link.id);
    await page.getByRole('button', { name: 'Plans' }).press('Enter');
    await expect(page.getByText(texts.shareLinkGone)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Work' })).toHaveCount(0);
  });
}

test('downloads from a link that is open to anyone', async ({ page }) => {
  const { drive } = createUserClient();
  const nodeId = await createSharedFolder(drive);
  await drive.links.setAccess(nodeId, 'viewer');
  await page.goto(`/shared.html#node=${nodeId}`);

  const download = page.waitForEvent('download');
  await page
    .getByRole('button', { name: ENGLISH.downloadLabel('notes.txt') })
    .click();

  expect((await download).suggestedFilename()).toBe('notes.txt');
});

test('lets people with an account edit through a link', async ({ page }) => {
  const { drive } = createUserClient();
  const nodeId = await createSharedFolder(drive);
  await drive.links.setAccess(nodeId, 'editor');
  await page.goto(`/shared.html#node=${nodeId}`);

  await page.getByRole('button', { name: ENGLISH.openInDrive }).click();

  await expect(page.getByRole('row', { name: 'notes.txt' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: ENGLISH.newFolder, exact: true }),
  ).toBeVisible();
});
