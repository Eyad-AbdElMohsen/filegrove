import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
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
import type { UploadResponseDto } from '../../src/modules/files/uploads/dtos/upload-response.dto.js';
import { Upload } from '../../src/modules/files/uploads/entities/upload.entity.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

const FILE_SIZE = 10;

/** The client got no answer, so it starts the same upload again. */
describe('Repeated uploads', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let input: { fileName: string; sizeBytes: number; requestId: string };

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
    input = { fileName: 'a', sizeBytes: FILE_SIZE, requestId: randomUUID() };
  });

  async function start(
    client: FilesClient,
    body: object = input,
    path = '/uploads',
  ): Promise<UploadResponseDto> {
    const response = await client.post(path, body).expect(201);

    return response.body as UploadResponseDto;
  }

  async function getReservedBytes(client: FilesClient): Promise<number> {
    const response = await client.get('/storage/usage').expect(200);

    return (response.body as { reservedBytes: number }).reservedBytes;
  }

  it('returns the same upload, with URLs that work', async () => {
    const first = await start(ali);
    const second = await start(ali);

    expect(second).toMatchObject({
      id: first.id,
      expiresAt: first.expiresAt,
      partCount: 1,
    });
    expect(await getReservedBytes(ali)).toBe(FILE_SIZE);

    expect(await sendPart(second.parts[0]?.url ?? '', FILE_SIZE)).toBe(200);
    await ali.completeUpload(second.id).expect(200);
    expect(await getReservedBytes(ali)).toBe(0);
  });

  it('starts one upload for requests at the same time, also in the last space', async () => {
    await ali.setStorageLimit(FILE_SIZE);
    const storage = app.get(StorageProvider);
    const startUpload = vi.spyOn(storage, 'startUpload');
    const abortUpload = vi.spyOn(storage, 'abortUpload');

    const uploads = await Promise.all([start(ali), start(ali), start(ali)]);

    expect(new Set(uploads.map(({ id }) => id)).size).toBe(1);
    expect(await getReservedBytes(ali)).toBe(FILE_SIZE);
    // Only the upload that is used stays open in storage.
    expect(startUpload).toHaveBeenCalledTimes(3);
    expect(abortUpload).toHaveBeenCalledTimes(2);
    startUpload.mockRestore();
    abortUpload.mockRestore();
  });

  it.each([{ fileName: 'b' }, { sizeBytes: 11 }, { mimeType: 'image/png' }])(
    'refuses the same id with %o',
    async (change) => {
      await start(ali);

      const response = await ali
        .post('/uploads', { ...input, ...change })
        .expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'REQUEST_ID_USED' },
      });
      expect(await getReservedBytes(ali)).toBe(FILE_SIZE);
    },
  );

  it('refuses the same id for another folder', async () => {
    const folder = await ali.createFolder('Folder');
    await start(ali);

    await ali.post('/uploads', { ...input, parentId: folder.id }).expect(409);
  });

  it('refuses the id of an expired upload', async () => {
    const { id } = await start(ali);
    await app
      .get(DataSource)
      .manager.update(Upload, { id }, { expiresAt: new Date(0) });

    await ali.post('/uploads', input).expect(409);
  });

  it('refuses an id that is not a UUID', async () => {
    await ali.post('/uploads', { ...input, requestId: 'a' }).expect(400);
  });

  it('finds the upload when the answer of the database was lost', async () => {
    const dataSource = app.get(DataSource);
    const transaction = dataSource.transaction.bind(dataSource) as (
      run: (manager: EntityManager) => Promise<unknown>,
    ) => Promise<unknown>;
    const spy = vi
      .spyOn(dataSource, 'transaction')
      .mockImplementationOnce(async (run) => {
        await transaction(run as never);

        throw new Error('Connection lost');
      });
    await ali.post('/uploads', input).expect(500);
    spy.mockRestore();

    const upload = await start(ali);

    expect(await getReservedBytes(ali)).toBe(FILE_SIZE);

    expect(await sendPart(upload.parts[0]?.url ?? '', FILE_SIZE)).toBe(200);
    await ali.completeUpload(upload.id).expect(200);
  });

  it('keeps the ids of users apart', async () => {
    const [first, second] = await Promise.all([start(ali), start(mona)]);

    expect(second.id).not.toBe(first.id);
  });

  it('forgets the id when the upload is cancelled', async () => {
    const first = await start(ali);
    await ali.abortUpload(first.id).expect(204);

    expect((await start(ali)).id).not.toBe(first.id);
  });

  it('checks the role again', async () => {
    const folder = await ali.createFolder('Folder');
    await ali.setGrant(folder.id, mona.userId, 'editor').expect(200);
    const body = { ...input, parentId: folder.id };
    await start(mona, body);

    await ali.removeGrant(folder.id, mona.userId).expect(200);

    await mona.post('/uploads', body).expect(404);
  });

  describe('of new content', () => {
    let file: NodeResponseDto;
    let path: string;
    let body: object;

    beforeEach(async () => {
      file = await ali.uploadFile('a', 5);
      path = `/nodes/${file.id}/content`;
      body = {
        contentId: file.contentId,
        sizeBytes: FILE_SIZE,
        requestId: input.requestId,
      };
    });

    it('returns the same upload, also after a rename', async () => {
      const first = await start(ali, body, path);
      await ali.patch(`/nodes/${file.id}`, { name: 'b' }).expect(200);

      const second = await start(ali, body, path);

      expect(second.id).toBe(first.id);
      expect(await getReservedBytes(ali)).toBe(FILE_SIZE);
    });

    it('refuses the same id when the file has a new owner who pays', async () => {
      await start(ali, body, path);
      const { id } = await ali.offer(file.id, mona);
      await mona.answer(id, 'accept').expect(200);

      const response = await ali.post(path, body).expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'REQUEST_ID_USED' },
      });
    });

    it('starts one upload in the last space of the owner', async () => {
      await ali.setStorageLimit(5 + FILE_SIZE);

      const uploads = await Promise.all([
        start(ali, body, path),
        start(ali, body, path),
      ]);

      expect(uploads[1].id).toBe(uploads[0].id);
      expect(await getReservedBytes(ali)).toBe(FILE_SIZE);
    });

    it('refuses the same id for another version of the file', async () => {
      await start(ali, body, path);
      const { id, parts } = await ali.startReplacement(file, 6);
      await sendPart(parts[0]?.url ?? '', 6);
      await ali.completeUpload(id).expect(200);

      const old = await ali.post(path, body).expect(409);
      const latest = await ali
        .post(path, { ...body, contentId: id })
        .expect(409);

      expect(old.body).toMatchObject({ error: { code: 'CHANGED_MEANWHILE' } });
      expect(latest.body).toMatchObject({ error: { code: 'REQUEST_ID_USED' } });
    });

    it('does not mix with new files', async () => {
      await start(ali, body, path);

      await ali.post('/uploads', input).expect(409);
    });
  });
});
