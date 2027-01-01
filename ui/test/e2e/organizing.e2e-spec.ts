import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { ARABIC } from '../../src/messages/arabic.js';
import { ENGLISH } from '../../src/messages/english.js';
import { createUserClient } from './support/create-user-client.js';
import { getRowName } from './support/get-row-name.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

/** The pointer has to move in steps, like a hand does. */
async function drag(page: Page, from: Locator, to: Locator): Promise<void> {
  await from.hover();
  await page.mouse.down();
  await to.hover({ force: true });
  await to.hover({ force: true, position: { x: 12, y: 12 } });
  await page.mouse.up();
}

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`organizes with the keyboard only (${locale})`, async ({ page }) => {
    const { drive, userName } = createUserClient();
    await drive.folders.create({ name: 'Home' });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const newFolderButton = page.getByRole('button', { name: texts.newFolder });

    await newFolderButton.press('Enter');
    await page.keyboard.type('Work');
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);
    await page.keyboard.press('Enter');
    const work = page.getByRole('row', { name: 'Work' });
    await expect(work).toBeVisible();
    await expect(newFolderButton).toBeFocused();

    await work.focus();
    await page.keyboard.press(locale === 'en' ? 'ArrowLeft' : 'ArrowRight');
    await page.keyboard.press('Enter');
    await page
      .getByRole('menuitem', { name: texts.actions.rename })
      .press('Enter');
    await page.keyboard.type('Office');
    await page.keyboard.press('Enter');
    const office = page.getByRole('row', { name: 'Office' });
    await expect(office).toBeVisible();
    await expect(
      page.getByRole('button', { name: texts.actionsLabel('Office') }),
    ).toBeFocused();

    await page.keyboard.press('Enter');
    await page
      .getByRole('menuitem', { name: texts.actions.move, exact: true })
      .press('Enter');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Home' }).press('Enter');
    await expect(dialog.getByRole('heading', { name: 'Home' })).toBeFocused();
    await dialog.getByRole('button', { name: texts.moveHere }).press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(office).toHaveCount(0);

    // The row is gone, but the keyboard is still in the drive.
    await expect(page.locator('[data-theme]:focus')).toHaveCount(1);
  });

  test(`moves by dragging, down and up again (${locale})`, async ({ page }) => {
    const { drive, userName } = createUserClient();
    for (const name of ['Home', 'One', 'Two']) {
      // eslint-disable-next-line no-await-in-loop -- three requests are fast
      await drive.folders.create({ name });
    }
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const getRow = (name: string): Locator => page.getByRole('row', { name });

    await getRowName(getRow('One')).click();
    await getRowName(getRow('Two')).click({ modifiers: ['Shift'] });
    await drag(page, getRowName(getRow('One')), getRow('Home'));
    await expect(getRow('One')).toHaveCount(0);
    await expect(getRow('Two')).toHaveCount(0);

    await getRowName(getRow('Home')).dblclick();
    await expect(getRow('Two')).toBeVisible();
    await drag(
      page,
      getRowName(getRow('One')),
      page
        .getByRole('navigation', { name: texts.breadcrumbsLabel })
        .getByRole('button', { name: texts.myFiles }),
    );
    await expect(getRow('One')).toHaveCount(0);
    await expect(getRow('Two')).toBeVisible();
  });
}

test('moves with the keyboard by dragging', async ({ page }) => {
  const { drive, userName } = createUserClient();
  await drive.folders.create({ name: 'Home' });
  await drive.folders.create({ name: 'One' });
  await page.goto(`/?user=${userName}`);
  const one = page.getByRole('row', { name: 'One' });

  await one.focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(one.getByRole('button', { name: /^Drag/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('button', { name: 'Drop on Home' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(one).toHaveCount(0);

  await page.getByRole('row', { name: 'Home' }).focus();
  await page.keyboard.press('Enter');
  await one.focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  const myFiles = page
    .getByRole('navigation', { name: 'Path' })
    .getByRole('button', { name: 'My files' });
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(myFiles).toBeFocused({ timeout: 100 });
  }).toPass();
  await page.keyboard.press('Enter');
  await expect(one).toHaveCount(0);
});

test('explains a refused move', async ({ page }) => {
  const { drive, userName } = createUserClient();
  await drive.folders.create({ name: 'Home' });
  await drive.folders.create({ name: 'One' });
  await page.route('**/v1/nodes/move', (route) =>
    route.fulfill({
      status: 409,
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: { error: { code: 'TOO_DEEP', message: '' } },
    }),
  );
  await page.goto(`/?user=${userName}`);

  await drag(
    page,
    getRowName(page.getByRole('row', { name: 'One' })),
    page.getByRole('row', { name: 'Home' }),
  );

  await expect(page.getByRole('alert')).toHaveText(ENGLISH.tooDeep);
  await expect(page.getByRole('row', { name: 'One' })).toBeVisible();
});
