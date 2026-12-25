import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { ENGLISH } from '../../src/i18n/constants/english.constant.js';
import { createLocalFiles } from './support/create-local-files.js';
import { createUserClient } from './support/create-user-client.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

/** The buttons are the last thing in a row, so one step back leads there. */
async function chooseAction(
  page: Page,
  row: Locator,
  locale: 'en' | 'ar',
  action: 'trash' | 'restore' | 'delete',
): Promise<void> {
  await row.focus();
  await page.keyboard.press(locale === 'en' ? 'ArrowLeft' : 'ArrowRight');
  await page.keyboard.press('Enter');
  await page
    .getByRole('menuitem', { name: TEXTS[locale].actions[action] })
    .press('Enter');
}

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`trashes, restores and deletes with the keyboard only (${locale})`, async ({
    page,
  }) => {
    const { drive, userName } = createUserClient();
    await drive.folders.create({ name: 'Work' });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const work = page.getByRole('row', { name: 'Work' });
    const trash = page.getByRole('button', { name: texts.trash, exact: true });

    await chooseAction(page, work, locale, 'trash');
    await expect(work).toHaveCount(0);

    await trash.press('Enter');
    await expect(page.getByText(texts.trashNote)).toBeVisible();
    await chooseAction(page, work, locale, 'restore');
    await expect(work).toHaveCount(0);

    await page.getByRole('button', { name: texts.myFiles }).press('Enter');
    await chooseAction(page, work, locale, 'trash');
    await expect(work).toHaveCount(0);
    await trash.press('Enter');
    await chooseAction(page, work, locale, 'delete');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);
    await dialog
      .getByRole('button', { name: texts.actions.delete })
      .press('Enter');

    await expect(page.getByText(texts.emptySections.trash)).toBeVisible();
    await expect(
      page.locator('[data-theme]:focus, [data-theme] :focus'),
    ).toHaveCount(1);
  });

  test(`shows and frees storage (${locale})`, async ({ page }) => {
    const { drive, userName } = createUserClient();
    await drive.fetch('/v1/uploads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileName: 'film.mp4',
        sizeBytes: 2_000_000,
        mimeType: 'video/mp4',
      }),
    });
    const folder = await createLocalFiles({ 'plan.txt': 'plan' });
    // The panel of the uploads has a row for it too.
    const plan = page
      .getByRole('grid', { name: texts.itemsLabel })
      .getByRole('row', { name: 'plan.txt' });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    await page
      .locator('input[multiple]')
      .setInputFiles(path.join(folder, 'plan.txt'));
    await expect(plan).toBeVisible();

    await page.getByRole('button', { name: texts.storage }).press('Enter');

    await expect(plan).toBeVisible();
    await expect(page.getByRole('meter')).toHaveAttribute(
      'aria-valuenow',
      '2000004',
    );
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);
    await page
      .getByRole('button', { name: texts.cancelUpload('film.mp4') })
      .press('Enter');
    await expect(page.getByRole('meter')).toHaveAttribute('aria-valuenow', '4');
    await expect(page.getByText(texts.openUploads)).toHaveCount(0);
    await expect(
      page.locator('[data-theme]:focus, [data-theme] :focus'),
    ).toHaveCount(1);
  });
}

test('keeps the keyboard in the drive when a selection goes away', async ({
  page,
}) => {
  const { drive, userName } = createUserClient();
  await drive.folders.create({ name: 'One' });
  await drive.folders.create({ name: 'Two' });
  await page.goto(`/?user=${userName}&locale=en`);
  await page.getByRole('row', { name: 'One' }).focus();
  await page.keyboard.press('Control+a');

  await page
    .getByRole('button', { name: ENGLISH.selectionActionsLabel })
    .press('Enter');
  await page
    .getByRole('menuitem', { name: ENGLISH.actions.trash })
    .press('Enter');

  await expect(page.getByText(ENGLISH.emptySections.myFiles)).toBeVisible();
  await expect(
    page.locator('[data-theme]:focus, [data-theme] :focus'),
  ).toHaveCount(1);
});
