import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { StorageDeletion } from '../../src/modules/files/data/entities/storage-deletion.entity.js';
import { Node } from '../../src/modules/files/data/entities/node.entity.js';
import { Upload } from '../../src/modules/files/uploads/entities/upload.entity.js';
import { StorageCleanupService } from '../../src/modules/files/uploads/services/storage-cleanup.service.js';
import { getFileKey } from '../../src/modules/files/uploads/utilities/get-file-key.utility.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

describe('Storage cleanup', () => {
  let app: INestApplication<App>;
  let client: FilesClient;
  let storage: StorageProvider;

  beforeAll(async () => {
    app = await createTestApplication();
    storage = app.get(StorageProvider);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    client = await createFilesClient(app);
  });

  function cleanUp(): Promise<void> {
    return app.get(StorageCleanupService).cleanUp();
  }

  async function getFileId(nodeId: string): Promise<string> {
    const node = await app
      .get(DataSource)
      .getRepository(Node)
      .findOneByOrFail({ id: nodeId });

    return node.fileId ?? '';
  }

  it('deletes the bytes of deleted files, and no others', async () => {
    const folder = await client.createFolder('Folder');
    const deleted = await client.uploadFile('deleted.txt', 1, folder.id);
    const kept = await client.uploadFile('kept.txt', 1);
    const deletedKey = getFileKey(await getFileId(deleted.id));
    const keptKey = getFileKey(await getFileId(kept.id));
    await client.trash(folder.id).expect(200);
    await client.delete(folder.id).expect(204);

    await cleanUp();

    expect(await storage.hasObject(deletedKey)).toBe(false);
    expect(await storage.hasObject(keptKey)).toBe(true);
  });

  it('ends uploads that were aborted', async () => {
    const upload = await client.startUpload(10);
    await client.abortUpload(upload.id).expect(204);

    await cleanUp();

    expect(await sendPart(upload.parts[0]?.url ?? '', 10)).toBe(404);
  });

  it('ends uploads that expired, and frees their space', async () => {
    const upload = await client.startUpload(10);
    const openUpload = await client.startUpload(5);
    await app
      .get(DataSource)
      .getRepository(Upload)
      .update({ id: upload.id }, { expiresAt: new Date(Date.now() - 1000) });

    await cleanUp();

    expect(await sendPart(upload.parts[0]?.url ?? '', 10)).toBe(404);
    expect(await sendPart(openUpload.parts[0]?.url ?? '', 5)).toBe(200);
    const usage = await client.get('/storage/usage').expect(200);
    expect(usage.body).toMatchObject({ reservedBytes: 5 });
  });

  it('deletes an object that was complete when the upload was aborted', async () => {
    const upload = await client.startUpload(10);
    await sendPart(upload.parts[0]?.url ?? '', 10);
    const { storageUploadId } = await app
      .get(DataSource)
      .getRepository(Upload)
      .findOneByOrFail({ id: upload.id });
    const storageUpload = {
      key: getFileKey(upload.id),
      uploadId: storageUploadId,
    };
    await storage.completeUpload(
      storageUpload,
      await storage.listParts(storageUpload),
    );
    await client.abortUpload(upload.id).expect(204);

    await cleanUp();

    expect(await storage.hasObject(storageUpload.key)).toBe(false);
  });

  it('retries a file that storage failed to delete, and does the rest', async () => {
    const failing = await client.startUpload(10);
    const healthy = await client.startUpload(10);
    await client.abortUpload(failing.id).expect(204);
    await client.abortUpload(healthy.id).expect(204);
    const deletions = app.get(DataSource).getRepository(StorageDeletion);
    const deleteObject = storage.deleteObject.bind(storage);
    const spy = vi
      .spyOn(storage, 'deleteObject')
      .mockImplementation((key) =>
        key === getFileKey(failing.id)
          ? Promise.reject(new Error('No storage'))
          : deleteObject(key),
      );

    await expect(cleanUp()).rejects.toThrow('failed to delete 1 files');
    spy.mockRestore();

    expect(await deletions.existsBy({ fileId: healthy.id })).toBe(false);
    expect(await deletions.existsBy({ fileId: failing.id })).toBe(true);

    await cleanUp();
    expect(await deletions.existsBy({ fileId: failing.id })).toBe(false);
  });
});
