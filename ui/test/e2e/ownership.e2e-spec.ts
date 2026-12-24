import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ARABIC } from '../../src/i18n/constants/arabic.constant.js';
import { ENGLISH } from '../../src/i18n/constants/english.constant.js';
import { createUserClient } from './support/create-user-client.js';
import { uploadFile } from './support/upload-file.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };
const FILE = { content: 'Hello', mimeType: 'text/plain', name: 'notes.txt' };

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`takes over an offered file (${locale})`, async ({ page }) => {
    const owner = createUserClient();
    const recipient = createUserClient();
    // Core has to know both before one can offer something to the other.
    await recipient.api.GET('/v1/me');
    const nodeId = await uploadFile(owner.api, FILE);
    await owner.api.POST('/v1/ownership-invitations', {
      body: { externalId: recipient.userName, nodeId },
    });
    await page.goto(`/?user=${recipient.userName}&locale=${locale}`);

    await page
      .getByRole('button', {
        name: `${texts.sharedWithMe} ${texts.offers.received}`,
      })
      .press('Enter');
    const offers = page.getByRole('region', { name: texts.offers.received });
    await expect(offers).toContainText('notes.txt');
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);
    await offers
      .getByRole('button', { name: `${texts.offerAnswers.accept}: notes.txt` })
      .press('Enter');
    await page
      .getByRole('dialog', { name: texts.acceptTitle('notes.txt') })
      .getByRole('button', { name: texts.offerAnswers.accept })
      .press('Enter');
    await expect(offers).toHaveCount(0);
    await page
      .getByRole('button', { name: texts.myFiles, exact: true })
      .click();
    await expect(page.getByRole('row', { name: 'notes.txt' })).toBeVisible();

    const { data } = await owner.api.GET('/v1/nodes/{nodeId}', {
      params: { path: { nodeId } },
    });
    expect(data).toMatchObject({ ownRole: 'editor' });
  });
}

test('offers a file and takes the offer back', async ({ page }) => {
  const { api, userName } = createUserClient();
  await uploadFile(api, FILE);
  await page.goto(`/?user=${userName}`);
  await page
    .getByRole('button', { name: ENGLISH.actionsLabel('notes.txt') })
    .click();
  await page.getByRole('menuitem', { name: ENGLISH.actions.offer }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('combobox').fill('aliaa');
  await page.getByRole('option', { name: 'aliaa' }).click();
  await expect(
    dialog.getByRole('button', { name: ENGLISH.chooseSomeoneElse }),
  ).toBeFocused();
  await dialog.getByRole('button', { name: ENGLISH.sendOffer }).click();

  const offers = page.getByRole('region', { name: ENGLISH.offers.sent });
  await expect(offers).toContainText('aliaa');
  await offers
    .getByRole('button', { name: ENGLISH.offerAnswers.cancel })
    .click();

  await expect(offers).toHaveCount(0);
  await expect(page.getByRole('row', { name: 'notes.txt' })).toBeVisible();
});
