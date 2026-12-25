import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { StorageCleanupService } from '../../src/modules/files/uploads/services/storage-cleanup.service.js';
import { getFileKey } from '../../src/modules/files/data/utilities/get-file-key.utility.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { runAfterAssembly } from '../utilities/run-after-assembly.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

/** Ali owns the folder and the file. Mona edits them. */
describe('Replace content', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let file: NodeResponseDto;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    [ali, mona] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
    folder = await ali.createFolder('Folder');
    file = await ali.uploadFile('report.pdf', 10, folder.id);
    await ali.setGrant(folder.id, mona.userId, 'editor').expect(200);
  });

  /** Sends all bytes, and leaves the last step to the test. */
  async function sendContent(
    client: FilesClient,
    sizeBytes: number,
  ): Promise<string> {
    const { id, parts } = await client.startReplacement(file, sizeBytes);
    await sendPart(parts[0]?.url ?? '', sizeBytes);

    return id;
  }

  function hasBytes(fileId: string): Promise<boolean> {
    return app.get(StorageProvider).hasObject(getFileKey(fileId));
  }

  async function getUsage(client: FilesClient): Promise<object> {
    return (await client.get('/storage/usage').expect(200)).body as object;
  }

  it('keeps the item and changes only its content', async () => {
    const uploadId = await sendContent(mona, 25);

    const response = await mona.completeUpload(uploadId).expect(200);

    expect(response.body).toMatchObject({
      id: file.id,
      name: 'report.pdf',
      parentId: folder.id,
      contentId: uploadId,
      sizeBytes: 25,
    });
    expect(await ali.listNames(folder.id)).toEqual(['report.pdf']);
    const opened = await ali.get(`/nodes/${file.id}`).expect(200);
    expect(opened.body).toMatchObject({ ownerId: ali.userId });
  });

  it('counts the space for the owner, not for the uploader', async () => {
    const uploadId = await sendContent(mona, 25);

    expect(await getUsage(ali)).toMatchObject({
      usedBytes: 10,
      reservedBytes: 25,
    });

    await mona.completeUpload(uploadId).expect(200);

    expect(await getUsage(ali)).toMatchObject({
      usedBytes: 25,
      reservedBytes: 0,
    });
    expect(await getUsage(mona)).toMatchObject({
      usedBytes: 0,
      reservedBytes: 0,
    });
  });

  it('refuses content the owner has no space for', async () => {
    await ali.setStorageLimit(30);

    const response = await mona
      .post(`/nodes/${file.id}/content`, {
        contentId: file.contentId,
        sizeBytes: 21,
      })
      .expect(409);

    expect(response.body).toMatchObject({ error: { code: 'QUOTA_EXCEEDED' } });
  });

  it('deletes the old bytes and keeps the new ones', async () => {
    const uploadId = await sendContent(ali, 5);
    await ali.completeUpload(uploadId).expect(200);

    await app.get(StorageCleanupService).cleanUp();

    expect(await hasBytes(file.contentId ?? '')).toBe(false);
    expect(await hasBytes(uploadId)).toBe(true);
  });

  it('lets link editors replace content, and hides the folder above', async () => {
    await ali.setLinkAccess(file.id, 'editor').expect(200);
    const omar = await createFilesClient(app);
    const uploadId = await sendContent(omar, 5);

    const response = await omar.completeUpload(uploadId).expect(200);

    expect(response.body).toMatchObject({
      contentId: uploadId,
      parentId: null,
    });
  });

  it('frees the space when the owner changes during the start', async () => {
    const { id } = await ali.offer(file.id, mona);
    const storage = app.get(StorageProvider);
    const startUpload = storage.startUpload.bind(storage);
    vi.spyOn(storage, 'startUpload').mockImplementationOnce(async (key) => {
      await mona.answer(id, 'accept').expect(200);

      return startUpload(key);
    });

    await mona
      .post(`/nodes/${file.id}/content`, {
        contentId: file.contentId,
        sizeBytes: 5,
      })
      .expect(409);

    expect(await getUsage(ali)).toMatchObject({ reservedBytes: 0 });
  });

  it('refuses to start from content that is not the latest', async () => {
    const uploadId = await sendContent(ali, 5);
    await ali.completeUpload(uploadId).expect(200);

    const response = await mona
      .post(`/nodes/${file.id}/content`, {
        contentId: file.contentId,
        sizeBytes: 5,
      })
      .expect(409);

    expect(response.body).toMatchObject({
      error: { code: 'CHANGED_MEANWHILE' },
    });
  });

  it('lets only one of two parallel replacements win', async () => {
    const uploadIds = [await sendContent(ali, 5), await sendContent(mona, 6)];

    const responses = await Promise.all([
      ali.completeUpload(uploadIds[0] ?? ''),
      mona.completeUpload(uploadIds[1] ?? ''),
    ]);

    expect(responses.map(({ status }) => status).sort()).toEqual([200, 409]);

    const loser = responses[0].status === 409 ? 0 : 1;
    const loserId = uploadIds[loser] ?? '';
    await (loser === 0 ? ali : mona).abortUpload(loserId).expect(204);
    await app.get(StorageCleanupService).cleanUp();

    expect(await hasBytes(loserId)).toBe(false);
    expect(await hasBytes(uploadIds[1 - loser] ?? '')).toBe(true);
    expect(await getUsage(ali)).toMatchObject({ reservedBytes: 0 });
  });

  it('returns the same file when the last step is repeated', async () => {
    const uploadId = await sendContent(mona, 5);

    const responses = await Promise.all([
      mona.completeUpload(uploadId),
      mona.completeUpload(uploadId),
    ]);
    const later = await mona.completeUpload(uploadId).expect(200);

    expect(responses.map(({ status }) => status)).toEqual([200, 200]);
    expect(later.body).toMatchObject({ id: file.id, contentId: uploadId });
  });

  it('checks the role again at the end', async () => {
    const uploadId = await sendContent(mona, 5);
    await ali.setGrant(folder.id, mona.userId, 'viewer').expect(200);

    await mona.completeUpload(uploadId).expect(403);

    const response = await ali.get(`/nodes/${file.id}`).expect(200);
    expect(response.body).toMatchObject({ contentId: file.contentId });
  });

  it('is refused when the user was suspended while it was assembled', async () => {
    const uploadId = await sendContent(mona, 20);
    runAfterAssembly(app, () => mona.suspend());

    await mona.completeUpload(uploadId).expect(403);

    const response = await ali.get(`/nodes/${file.id}`).expect(200);
    expect(response.body).toMatchObject({ contentId: file.contentId });
  });

  it('refuses a file that went to trash meanwhile', async () => {
    const uploadId = await sendContent(ali, 5);
    await ali.trash(file.id).expect(200);

    const response = await ali.completeUpload(uploadId).expect(409);

    expect(response.body).toMatchObject({ error: { code: 'IN_TRASH' } });
  });

  it('gives the space back when the upload is cancelled', async () => {
    const uploadId = await sendContent(mona, 5);

    await mona.abortUpload(uploadId).expect(204);

    await mona.completeUpload(uploadId).expect(404);
    expect(await getUsage(ali)).toMatchObject({
      usedBytes: 10,
      reservedBytes: 0,
    });
  });

  it('refuses viewers and folders', async () => {
    await ali.setGrant(folder.id, mona.userId, 'viewer').expect(200);
    const input = { contentId: file.contentId, sizeBytes: 5 };

    await mona.post(`/nodes/${file.id}/content`, input).expect(403);

    const response = await ali
      .post(`/nodes/${folder.id}/content`, input)
      .expect(400);

    expect(response.body).toMatchObject({ error: { code: 'NOT_A_FILE' } });
  });
});
