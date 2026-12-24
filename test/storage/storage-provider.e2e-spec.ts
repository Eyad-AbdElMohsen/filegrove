import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import type { StorageUpload } from '../../src/modules/storage/types/storage-upload.type.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

const FIRST_PART_SIZE = 5 * 1024 ** 2;

/** Every storage server must pass this. */
describe('Storage provider', () => {
  let app: INestApplication<App>;
  let storage: StorageProvider;
  let upload: StorageUpload;

  beforeAll(async () => {
    app = await createTestApplication();
    storage = app.get(StorageProvider);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    upload = await storage.startUpload(`test/${randomUUID()}`);
  });

  async function signPart(
    partNumber: number,
    sizeBytes: number,
  ): Promise<string> {
    const [part] = await storage.signParts(
      upload,
      [{ partNumber, sizeBytes }],
      60,
    );

    return part?.url ?? '';
  }

  it('takes a file in parts, sent in any order', async () => {
    const lastPart = await sendPart(await signPart(2, 10), 10);
    const firstPart = await sendPart(
      await signPart(1, FIRST_PART_SIZE),
      FIRST_PART_SIZE,
    );
    const parts = await storage.listParts(upload);

    expect([lastPart, firstPart]).toEqual([200, 200]);
    expect(parts).toMatchObject([
      { partNumber: 1, sizeBytes: FIRST_PART_SIZE },
      { partNumber: 2, sizeBytes: 10 },
    ]);
    await expect(
      storage.completeUpload(upload, parts),
    ).resolves.toBeUndefined();
  });

  it('takes an empty file', async () => {
    expect(await sendPart(await signPart(1, 0), 0)).toBe(200);

    const parts = await storage.listParts(upload);

    expect(parts).toMatchObject([{ partNumber: 1, sizeBytes: 0 }]);
    await expect(
      storage.completeUpload(upload, parts),
    ).resolves.toBeUndefined();
  });

  it('refuses a part of another size', async () => {
    const url = await signPart(1, 10);

    expect(await sendPart(url, 11)).toBe(403);
    expect(await sendPart(url, 9)).toBe(403);
    expect(await storage.listParts(upload)).toEqual([]);
  });

  it('refuses parts after the upload is complete', async () => {
    const url = await signPart(1, 10);
    await sendPart(url, 10);
    await storage.completeUpload(upload, await storage.listParts(upload));

    expect(await sendPart(url, 10)).toBe(404);
  });

  it('refuses parts after an abort, which can be repeated', async () => {
    const url = await signPart(1, 10);
    await sendPart(url, 10);

    await storage.abortUpload(upload);
    await storage.abortUpload(upload);

    expect(await sendPart(url, 10)).toBe(404);
  });

  it('deletes an object, which can be repeated', async () => {
    await sendPart(await signPart(1, 10), 10);
    await storage.completeUpload(upload, await storage.listParts(upload));
    expect(await storage.hasObject(upload.key)).toBe(true);

    await storage.deleteObject(upload.key);
    await storage.deleteObject(upload.key);

    expect(await storage.hasObject(upload.key)).toBe(false);
  });
});
