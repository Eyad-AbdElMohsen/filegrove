import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { ENGLISH } from '../../src/i18n/constants/english.constant.js';
import { createUserClient } from './support/create-user-client.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`shares with a person and by link, with the keyboard only (${locale})`, async ({
    page,
  }) => {
    const { api, userName } = createUserClient();
    const { data: folder } = await api.POST('/v1/folders', {
      body: { name: 'Work' },
    });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    await page.getByRole('row', { name: 'Work' }).focus();
    await page.keyboard.press(locale === 'en' ? 'ArrowLeft' : 'ArrowRight');
    await page.keyboard.press('Enter');
    await page
      .getByRole('menuitem', { name: texts.actions.share, exact: true })
      .press('Enter');
    const dialog = page.getByRole('dialog', {
      name: texts.shareTitle('Work'),
    });

    await expect(dialog.getByRole('combobox')).toBeFocused();
    await page.keyboard.type('aliaa');
    await expect(page.getByRole('listbox').getByRole('option')).toHaveCount(1);
    // The list takes keys a moment after it appears.
    await expect(async () => {
      await page.keyboard.press('ArrowDown');
      await expect(dialog.getByRole('combobox')).toHaveAttribute(
        'aria-activedescendant',
        /./,
        { timeout: 300 },
      );
    }).toPass();
    await page.keyboard.press('Enter');
    await expect(
      dialog.getByRole('button', { name: texts.roleOf('aliaa') }),
    ).toBeFocused();
    await dialog
      .getByRole('button', { name: texts.actions.share, exact: true })
      .press('Enter');
    await expect(dialog.getByRole('listitem')).toHaveCount(2);
    await expect(dialog.getByRole('combobox')).toBeFocused();
    const people = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(people.violations).toEqual([]);

    await dialog
      .getByRole('button', { name: texts.roleOf('aliaa') })
      .press('Enter');
    await page
      .getByRole('menuitemradio', { name: texts.removeAccess })
      .press('Enter');
    await expect(dialog.getByRole('listitem')).toHaveCount(1);
    await expect(dialog.locator(':focus')).toHaveCount(1);

    await dialog.getByRole('tab', { name: texts.people }).focus();
    await page.keyboard.press(locale === 'en' ? 'ArrowRight' : 'ArrowLeft');
    await dialog
      .getByRole('button', { name: texts.newShareLink })
      .press('Enter');
    await dialog.getByRole('checkbox', { name: texts.useLastDay }).press(' ');
    await expect(dialog.getByLabel(texts.lastDay)).toHaveValue(/^\d{4}-/);
    await dialog.getByRole('button', { name: texts.create }).press('Enter');
    await expect(
      dialog.getByRole('button', { name: texts.copyLink }),
    ).toBeVisible();
    await expect(
      dialog.getByRole('button', { name: texts.newShareLink }),
    ).toBeFocused();
    const links = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(links.violations).toEqual([]);

    await dialog
      .getByRole('listitem')
      .getByRole('button')
      .nth(1)
      .press('Enter');
    await expect(
      dialog.getByRole('group', { name: texts.deleteLinkQuestion }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(
      dialog.getByRole('listitem').getByRole('button').nth(1),
    ).toBeFocused();

    const { data } = await api.GET('/v1/nodes/{nodeId}/share-links', {
      params: { path: { nodeId: folder?.id ?? '' } },
    });
    expect(data?.items).toMatchObject([
      { allowDownload: true, hasPassword: false, isActive: true },
    ]);
  });
}
