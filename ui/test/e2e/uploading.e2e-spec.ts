import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { DriveClient, OpenUpload } from '@filegrove/sdk';
import type { Locator, Page } from '@playwright/test';
import { ARABIC } from '../../src/messages/arabic.js';
import { ENGLISH } from '../../src/messages/english.js';
import { createLocalFiles } from './support/create-local-files.js';
import { createUserClient } from './support/create-user-client.js';
import { dropLocalFiles } from './support/drop-local-files.js';
import { getRowName } from './support/get-row-name.js';

const TEXTS = { en: ENGLISH, ar: ARABIC };

/** Two parts, because a part has 16 MiB. */
const LARGE_SIZE = 17 * 1024 ** 2;

async function chooseFiles(
  page: Page,
  menuItem: string,
  files: string | string[],
): Promise<void> {
  await page.getByRole('button', { name: ENGLISH.upload, exact: true }).click();
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('menuitem', { name: menuItem }).click();
  await (await chooserPromise).setFiles(files);
}

function getRow(page: Page, name: string): Locator {
  return page
    .getByRole('grid', { name: ENGLISH.itemsLabel })
    .getByRole('row', { name });
}

function getUploadStatus(page: Page): Locator {
  return page
    .getByRole('region', { name: ENGLISH.uploadsLabel })
    .getByRole('status');
}

for (const locale of ['en', 'ar'] as const) {
  const texts = TEXTS[locale];

  test(`uploads with the keyboard only (${locale})`, async ({ page }) => {
    const { userName } = createUserClient();
    const folder = await createLocalFiles({ 'plan.txt': 'plan' });
    await page.goto(`/?user=${userName}&locale=${locale}`);

    await page
      .getByRole('button', { name: texts.upload, exact: true })
      .press('Enter');
    const chooserPromise = page.waitForEvent('filechooser');
    await page
      .getByRole('menuitem', { name: texts.uploadFiles })
      .press('Enter');
    await (await chooserPromise).setFiles(path.join(folder, 'plan.txt'));

    const panel = page.getByRole('region', { name: texts.uploadsLabel });
    await expect(panel.getByRole('status')).toHaveText(texts.uploadsDone(1));
    await expect(
      page.getByRole('button', { name: texts.actionsLabel('plan.txt') }),
    ).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .include('[data-theme]')
      .analyze();
    expect(violations).toEqual([]);

    await panel
      .getByRole('button', { name: texts.closeUploads })
      .press('Enter');
    await expect(panel).toHaveCount(0);
    await expect(page.locator('[data-theme]:focus')).toHaveCount(1);
  });
}

test('pauses a large file, and goes on in another place', async ({ page }) => {
  const { drive, userName } = createUserClient();
  const folder = await createLocalFiles({
    'video.mp4': Buffer.alloc(LARGE_SIZE, 'a'),
  });
  const sentParts: string[] = [];
  let release = (): void => undefined;
  const isReleased = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/partNumber=/, async (route) => {
    const partNumber =
      new URL(route.request().url()).searchParams.get('partNumber') ?? '';
    sentParts.push(partNumber);

    if (partNumber === '2') {
      await isReleased;
    }

    // The request is gone when the upload was paused.
    await route.continue().catch(() => undefined);
  });
  await page.goto(`/?user=${userName}`);

  await chooseFiles(page, ENGLISH.uploadFiles, path.join(folder, 'video.mp4'));
  await expect.poll(() => sentParts).toEqual(['1', '2']);
  await page
    .getByRole('button', { name: ENGLISH.pauseUpload('video.mp4') })
    .click();
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsPaused(1));
  await page.getByRole('button', { name: ENGLISH.starred }).click();
  release();
  await page
    .getByRole('button', { name: ENGLISH.resumeUpload('video.mp4') })
    .click();
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(1));

  // The second part can need another try, but the first one is never sent again.
  expect(sentParts.filter((partNumber) => partNumber === '1')).toHaveLength(1);
  const { items } = await drive.nodes.list();
  expect(items).toMatchObject([{ name: 'video.mp4', sizeBytes: LARGE_SIZE }]);
});

/** The uploads that core still waits for. */
async function listOpenUploads(drive: DriveClient): Promise<OpenUpload[]> {
  const { items } = await drive.uploads.list();

  return items;
}

/** Core starts these uploads, but the browser never hears about them. */
async function loseStartAnswers(page: Page, count: number): Promise<string[]> {
  const uploadIds: string[] = [];
  await page.route(
    /\/v1\/uploads$/,
    async (route) => {
      const response = await route.fetch();
      const { id } = (await response.json()) as { id: string };
      uploadIds.push(id);
      await route.abort('connectionreset');
    },
    { times: count },
  );

  return uploadIds;
}

test('reserves the space once when the answer to the start is lost', async ({
  page,
}) => {
  const { drive, userName } = createUserClient();
  const folder = await createLocalFiles({ 'plan.txt': 'plan' });
  await page.goto(`/?user=${userName}`);
  const lostIds = await loseStartAnswers(page, 1);
  const answerPromise = page.waitForResponse(
    (response) =>
      response.url().endsWith('/v1/uploads') &&
      response.request().method() === 'POST',
  );

  await chooseFiles(page, ENGLISH.uploadFiles, path.join(folder, 'plan.txt'));
  const { id } = (await (await answerPromise).json()) as { id: string };
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(1));

  expect(lostIds).toEqual([id]);
  expect(await listOpenUploads(drive)).toEqual([]);
});

test('frees the space of a start without an answer when it is canceled', async ({
  page,
}) => {
  const { drive, userName } = createUserClient();
  const folder = await createLocalFiles({ 'plan.txt': 'plan' });
  await page.goto(`/?user=${userName}`);
  // The next repeat comes after ten seconds, so there is time to cancel.
  const lostIds = await loseStartAnswers(page, 3);
  await chooseFiles(page, ENGLISH.uploadFiles, path.join(folder, 'plan.txt'));
  await expect.poll(() => lostIds, { timeout: 20_000 }).toHaveLength(3);
  expect(new Set(lostIds).size).toBe(1);

  await page
    .getByRole('button', { name: ENGLISH.cancelUpload('plan.txt') })
    .click();

  await expect.poll(() => listOpenUploads(drive)).toEqual([]);
});

test('goes on when the network is back', async ({ context, page }) => {
  const { userName } = createUserClient();
  const folder = await createLocalFiles({
    'video.mp4': Buffer.alloc(LARGE_SIZE, 'a'),
  });
  let isFirstTry = true;
  await page.route(/partNumber=2/, async (route) => {
    if (isFirstTry) {
      isFirstTry = false;
      await context.setOffline(true);
      await route.abort('internetdisconnected');
    } else {
      await route.continue();
    }
  });
  await page.goto(`/?user=${userName}`);

  await chooseFiles(page, ENGLISH.uploadFiles, path.join(folder, 'video.mp4'));
  await expect.poll(() => isFirstTry).toBe(false);
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsRunning(1));
  await context.setOffline(false);

  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(1), {
    timeout: 20_000,
  });
});

test('uploads a folder with what is inside', async ({ page }) => {
  const { userName } = createUserClient();
  const folder = await createLocalFiles({
    'Photos/2025/sea.txt': 'sea',
    'Photos/list.txt': 'list',
  });
  await page.goto(`/?user=${userName}`);

  await chooseFiles(page, ENGLISH.uploadFolder, path.join(folder, 'Photos'));
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(2));

  await getRowName(getRow(page, 'Photos')).dblclick();
  await expect(getRow(page, 'list.txt')).toBeVisible();
  await getRowName(getRow(page, '2025')).dblclick();
  await expect(getRow(page, 'sea.txt')).toBeVisible();
});

test('takes files that are dropped on the list or on a folder', async ({
  page,
}) => {
  const { drive, userName } = createUserClient();
  await drive.folders.create({ name: 'Home' });
  const folder = await createLocalFiles(
    { 'Photos/sea.txt': 'sea', 'plan.txt': 'plan' },
    ['Photos/Empty'],
  );
  await page.goto(`/?user=${userName}`);
  await expect(getRow(page, 'Home')).toBeVisible();
  const list = page.getByRole('grid', { name: ENGLISH.itemsLabel });

  await dropLocalFiles(page, [path.join(folder, 'Photos')], list, {
    x: 200,
    y: 250,
  });
  await expect(getRow(page, 'Photos')).toBeVisible();
  await dropLocalFiles(
    page,
    [path.join(folder, 'plan.txt')],
    getRow(page, 'Home'),
  );
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(2));

  // Beside the list, the browser would leave the page to open the file.
  await dropLocalFiles(
    page,
    [path.join(folder, 'plan.txt')],
    page.getByRole('searchbox'),
  );

  await getRowName(getRow(page, 'Photos')).dblclick();
  await expect(getRow(page, 'Empty')).toBeVisible();
  await expect(getRow(page, 'sea.txt')).toBeVisible();
  await page.getByRole('button', { name: ENGLISH.myFiles }).first().click();
  await getRowName(getRow(page, 'Home')).dblclick();
  await expect(getRow(page, 'plan.txt')).toBeVisible();
});

test('replaces the content of a file', async ({ page }) => {
  const { drive, userName } = createUserClient();
  const folder = await createLocalFiles({
    'plan.txt': 'plan',
    'new.txt': 'a longer plan',
  });
  await page.goto(`/?user=${userName}`);
  await chooseFiles(page, ENGLISH.uploadFiles, path.join(folder, 'plan.txt'));

  await page
    .getByRole('button', { name: ENGLISH.actionsLabel('plan.txt') })
    .click();
  await page.getByRole('menuitem', { name: ENGLISH.actions.replace }).click();
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: ENGLISH.chooseFile }).click();
  await (await chooserPromise).setFiles(path.join(folder, 'new.txt'));
  await expect(getUploadStatus(page)).toHaveText(ENGLISH.uploadsDone(2));

  const { items } = await drive.nodes.list();
  expect(items).toMatchObject([{ name: 'plan.txt', sizeBytes: 13 }]);
});
