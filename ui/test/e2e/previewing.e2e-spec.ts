import { readFile } from 'node:fs/promises';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { ARABIC } from '../../src/messages/arabic.js';
import { ENGLISH } from '../../src/messages/english.js';
import { createLocalFiles } from './support/create-local-files.js';
import { createUserClient } from './support/create-user-client.js';
import { getRowName } from './support/get-row-name.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

/** The smallest PNG there is, with one pixel. */
const IMAGE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

function getRow(page: Page, name: string): Locator {
  return page.locator('[role="row"]').filter({ hasText: name }).first();
}

/** Opens the drive of a new user, and uploads files to it. */
async function openDrive(
  page: Page,
  locale: 'en' | 'ar',
  contents: Record<string, string | Buffer>,
): Promise<void> {
  const { userName } = createUserClient();
  const names = Object.keys(contents);
  const folder = await createLocalFiles(contents);
  await page.goto(`/?user=${userName}&locale=${locale}`);
  await page
    .getByRole('button', { name: TEXTS[locale].upload, exact: true })
    .waitFor();
  await page
    .locator('input[multiple]')
    .first()
    .setInputFiles(names.map((name) => path.join(folder, name)));
  await page.getByRole('button', { name: TEXTS[locale].closeUploads }).click();
  await expect(page.locator('[role="row"]')).toHaveCount(names.length + 1);
}

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`shows files with the keyboard only (${locale})`, async ({ page }) => {
    await openDrive(page, locale, {
      'a-sea.png': IMAGE,
      'b-plan.txt': ARABIC.myFiles,
      'c-page.html': '<script>alert(1)</script>',
    });

    await getRow(page, 'a-sea.png').focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'a-sea.png' });
    const image = dialog.getByRole('img', { name: 'a-sea.png' });
    await expect
      .poll(() =>
        image.evaluate(({ naturalWidth }: HTMLImageElement) => naturalWidth),
      )
      .toBe(1);
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);

    await page.getByRole('button', { name: texts.nextFile }).press('Enter');
    await expect(
      page.frameLocator('iframe[title="b-plan.txt"]').getByText(ARABIC.myFiles),
    ).toBeVisible();

    await page.keyboard.press(locale === 'en' ? 'ArrowRight' : 'ArrowLeft');
    await expect(page.getByText(texts.noPreview)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(getRow(page, 'a-sea.png')).toBeFocused();
  });
}

test('downloads a file, and does not ask about unfinished uploads', async ({
  page,
}) => {
  const name = `${ARABIC.myFiles}.txt`;
  await openDrive(page, 'en', {
    'plan.txt': 'plan',
    [name]: ARABIC.myFiles,
  });
  await page.route(/partNumber=/, () => undefined);
  const folder = await createLocalFiles({ 'slow.txt': 'slow' });
  await page
    .locator('input[multiple]')
    .first()
    .setInputFiles(path.join(folder, 'slow.txt'));
  await expect(page.getByText(ENGLISH.uploadsRunning(1))).toBeVisible();
  let hasAsked = false;
  page.on('dialog', (dialog) => {
    hasAsked = true;
    void dialog.accept();
  });

  await page.getByRole('button', { name: ENGLISH.actionsLabel(name) }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: ENGLISH.actions.download }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe(name);
  expect(await readFile(await download.path(), 'utf8')).toBe(ARABIC.myFiles);
  expect(hasAsked).toBe(false);
  await expect(getRow(page, 'plan.txt')).toBeVisible();
});

test('downloads a selection as one zip', async ({ page }) => {
  await openDrive(page, 'en', { 'a.txt': 'a', 'b.txt': 'b' });
  await getRowName(getRow(page, 'a.txt')).click();
  await page.keyboard.press('Control+a');

  await page
    .getByRole('button', { name: ENGLISH.selectionActionsLabel })
    .click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: ENGLISH.actions.download }).click();
  await expect(page.getByText(ENGLISH.preparingZips(1))).toBeVisible();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe('Files.zip');
  await expect(page.getByText(ENGLISH.preparingZips(1))).toHaveCount(0);
});
