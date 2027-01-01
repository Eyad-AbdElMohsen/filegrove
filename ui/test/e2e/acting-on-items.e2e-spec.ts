import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { createUserClient } from './support/create-user-client.js';
import { getRowName } from './support/get-row-name.js';

/** Opens a drive with these folders, as rows or as cards. */
async function openFolders(
  page: Page,
  { names, view }: { names: string[]; view: 'List' | 'Grid' },
): Promise<(name: string) => Locator> {
  const { drive, userName } = createUserClient();
  await Promise.all(names.map((name) => drive.folders.create({ name })));
  await page.goto(`/?user=${userName}`);
  await page.getByRole('radio', { name: view }).click();

  return (name) => page.getByRole('row', { name });
}

/** The part of a row or card to click. */
function getTarget(item: Locator, view: 'List' | 'Grid'): Locator {
  return view === 'List' ? getRowName(item) : item;
}

for (const view of ['List', 'Grid'] as const) {
  test(`has a menu where the right button clicks (${view})`, async ({
    page,
  }) => {
    const getItem = await openFolders(page, { names: ['A1', 'B2'], view });
    await getTarget(getItem('A1'), view).click();

    await getItem('B2').click({ button: 'right', position: { x: 60, y: 20 } });

    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expect(page.getByText('1 selected', { exact: true })).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);

    await page.getByRole('menuitem', { name: 'Rename' }).click();
    await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('B2');
    await expect(menu).toBeHidden();
  });

  test(`deletes, brings back and selects with the keyboard (${view})`, async ({
    page,
  }) => {
    const getItem = await openFolders(page, { names: ['A1', 'B2'], view });
    await getTarget(getItem('A1'), view).click();

    await page.keyboard.press('Delete');
    await expect(getItem('A1')).toBeHidden();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(getItem('A1')).toBeVisible();

    await getTarget(getItem('A1'), view).dblclick();
    await expect(page.getByRole('heading', { name: 'A1' })).toBeFocused();
    await page.getByRole('button', { name: 'My files' }).last().click();
    await expect(getItem('B2')).toBeVisible();
    await page.keyboard.press('Control+a');
    await expect(page.getByText('2 selected', { exact: true })).toBeVisible();
  });

  test(`cuts items and pastes them into a folder (${view})`, async ({
    page,
  }) => {
    const getItem = await openFolders(page, { names: ['A1', 'B2'], view });
    await getTarget(getItem('A1'), view).click();
    await page.keyboard.press('Control+x');
    await expect(getItem('A1')).toHaveAttribute('data-cut');
    await expect(
      page.getByRole('button', { name: 'Paste here' }),
    ).toBeDisabled();

    await getTarget(getItem('B2'), view).dblclick();
    await expect(page.getByRole('heading', { name: 'B2' })).toBeFocused();
    await page.keyboard.press('Control+v');

    await expect(getItem('A1')).toBeVisible();
    await expect(page.getByText('Cut 1 item', { exact: false })).toBeHidden();
  });
}

test('copies the link of an item that is open to everyone', async ({
  context,
  page,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const getItem = await openFolders(page, { names: ['A1'], view: 'List' });

  async function copyLink(): Promise<void> {
    await getItem('A1').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Copy link' }).click();
  }

  // Nobody can open it yet, so it asks who should.
  await copyLink();
  await expect(page.getByRole('tab', { name: 'Links' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('button', { name: /Anyone with the link/ }).click();
  await page.getByRole('menuitemradio', { name: 'Can view' }).click();
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();

  await copyLink();
  await expect(page.getByText('Link copied.')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    '#',
  );
});
