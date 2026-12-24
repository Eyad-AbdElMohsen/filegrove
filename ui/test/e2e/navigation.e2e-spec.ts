import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { ENGLISH } from '../../src/i18n/constants/english.constant.js';
import { createUserClient } from './support/create-user-client.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

const SECTIONS = [
  'recent',
  'sharedWithMe',
  'starred',
  'trash',
  'myFiles',
] as const;

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`opens every section, searches and stars (${locale})`, async ({
    page,
  }) => {
    const { api, userName } = createUserClient();
    await api.POST('/v1/folders', { body: { name: 'Work' } });
    await api.POST('/v1/folders', { body: { name: 'Home' } });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const heading = page.getByRole('heading', { level: 2 });
    const sections = page.getByRole('navigation', {
      name: texts.sectionsLabel,
    });

    for (const section of SECTIONS) {
      // eslint-disable-next-line no-await-in-loop -- a user opens one at a time
      await sections.getByRole('button', { name: texts[section] }).click();
      // eslint-disable-next-line no-await-in-loop
      await expect(heading).toHaveText(texts[section]);
    }

    // The whole way to the menu and back works with the keyboard.
    const work = page.getByRole('row', { name: 'Work' });
    await work.focus();
    await page.keyboard.press(locale === 'en' ? 'ArrowLeft' : 'ArrowRight');
    await expect(
      page.getByRole('button', { name: texts.actionsLabel('Work') }),
    ).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toBeInViewport({ ratio: 1 });
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);
    await page
      .getByRole('menuitem', { name: texts.actions.star })
      .press('Enter');
    await expect(
      work.getByRole('img', { name: texts.isStarred }),
    ).toBeVisible();

    await sections.getByRole('button', { name: texts.starred }).click();
    await expect(work).toBeVisible();
    await expect(page.getByRole('row', { name: 'Home' })).toHaveCount(0);

    await page.getByRole('searchbox').fill('hom');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('row', { name: 'Home' })).toBeVisible();
    await expect(work).toHaveCount(0);
  });

  test(`has the sections in a menu when it is narrow (${locale})`, async ({
    page,
  }) => {
    const { userName } = createUserClient();
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`/?user=${userName}&locale=${locale}`);
    const opener = page.getByRole('button', { name: texts.openSections });

    await opener.click();
    const menu = page.getByRole('dialog', { name: texts.sectionsLabel });
    await expect(menu).toBeInViewport({ ratio: 1 });
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);

    await menu.getByRole('button', { name: texts.trash }).click();
    await expect(menu).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      texts.trash,
    );
    await expect(opener).toBeFocused();

    await opener.click();
    await page.setViewportSize({ width: 1200, height: 640 });
    await expect(menu).toHaveCount(0);
  });
}
