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
import { InsertNodeService } from '../../src/modules/files/data/services/insert-node.service.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { QuotaService } from '../../src/modules/files/quota/services/quota.service.js';
import type { SignedPartListResponseDto } from '../../src/modules/files/uploads/dtos/signed-part-list-response.dto.js';
import { Upload } from '../../src/modules/files/uploads/entities/upload.entity.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

const MEBIBYTE = 1024 ** 2;
/** Needs 101 parts. */
const LARGE_FILE_SIZE = 1601 * MEBIBYTE;

/** Ali owns the folder. */
describe('Uploads', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;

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
    await ali.setStorageLimit(LARGE_FILE_SIZE);
    folder = await ali.createFolder('Folder');
  });

  describe('start', () => {
    it('gives a URL that takes the file', async () => {
      const upload = await ali.startUpload(10, folder.id);

      expect(upload).toMatchObject({
        partCount: 1,
        partSizeBytes: 16 * MEBIBYTE,
      });
      expect(upload.parts).toMatchObject([{ partNumber: 1, sizeBytes: 10 }]);
      expect(await sendPart(upload.parts[0]?.url ?? '', 10)).toBe(200);
      // The file is not in the tree before the upload is complete.
      expect(await ali.listNames(folder.id)).toEqual([]);
    });

    it('splits a large file, and signs the first 100 parts', async () => {
      const upload = await ali.startUpload(LARGE_FILE_SIZE);

      expect(upload.partCount).toBe(101);
      expect(upload.parts).toHaveLength(100);
    });

    it('needs the editor role on the folder', async () => {
      const input = { fileName: 'a', sizeBytes: 1, parentId: folder.id };

      await mona.post('/uploads', input).expect(404);
      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
      await mona.post('/uploads', input).expect(403);
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      await mona.post('/uploads', input).expect(201);
    });

    it('refuses a folder in trash', async () => {
      await ali.trash(folder.id).expect(200);

      const response = await ali
        .post('/uploads', { fileName: 'a', sizeBytes: 1, parentId: folder.id })
        .expect(409);

      expect(response.body).toMatchObject({ error: { code: 'IN_TRASH' } });
    });

    it.each([
      { sizeBytes: -1 },
      { sizeBytes: 1.5 },
      { sizeBytes: 5001 * 1024 ** 3 },
      { sizeBytes: undefined },
      { fileName: 'a/b' },
      { mimeType: 'text/html; charset=utf-8' },
      { mimeType: 'text' },
    ])('refuses %o', async (change) => {
      const input = { fileName: 'a', sizeBytes: 1, ...change };

      const response = await ali.post('/uploads', input).expect(400);

      expect(response.body).toMatchObject({
        error: { code: 'VALIDATION_FAILED' },
      });
    });

    it('leaves nothing in storage when saving fails', async () => {
      const abortUpload = vi.spyOn(app.get(StorageProvider), 'abortUpload');
      const requireSpace = vi
        .spyOn(app.get(QuotaService), 'requireSpace')
        .mockRejectedValueOnce(new Error('No database'));

      await ali.post('/uploads', { fileName: 'a', sizeBytes: 1 }).expect(500);

      expect(abortUpload).toHaveBeenCalledOnce();
      abortUpload.mockRestore();
      requireSpace.mockRestore();
    });
  });

  describe('sign parts', () => {
    it('gives URLs for the parts that were asked for', async () => {
      const { id } = await ali.startUpload(LARGE_FILE_SIZE);

      const response = await ali
        .post(`/uploads/${id}/parts`, { partNumbers: [101, 2] })
        .expect(200);

      const { parts } = response.body as SignedPartListResponseDto;
      expect(parts).toMatchObject([
        { partNumber: 101, sizeBytes: MEBIBYTE },
        { partNumber: 2, sizeBytes: 16 * MEBIBYTE },
      ]);
      expect(await sendPart(parts[0]?.url ?? '', MEBIBYTE)).toBe(200);
    });

    it('refuses a part that the file does not have', async () => {
      const { id } = await ali.startUpload(10);

      const response = await ali
        .post(`/uploads/${id}/parts`, { partNumbers: [2] })
        .expect(400);

      expect(response.body).toMatchObject({
        error: { code: 'PART_NOT_FOUND' },
      });
    });

    it.each([[[]], [[0]], [[1, 1]], [[1001]], [['1']]])(
      'refuses the part numbers %j',
      async (partNumbers) => {
        const { id } = await ali.startUpload(10);

        await ali.post(`/uploads/${id}/parts`, { partNumbers }).expect(400);
      },
    );
  });

  describe('complete', () => {
    it('adds the file to the folder', async () => {
      const file = await ali.uploadFile('report.pdf', 10, folder.id);

      expect(file).toMatchObject({
        type: 'file',
        name: 'report.pdf',
        parentId: folder.id,
        ownerId: folder.ownerId,
        sizeBytes: 10,
        mimeType: 'application/octet-stream',
      });
      expect(await ali.listNames(folder.id)).toEqual(['report.pdf']);
    });

    it('adds an empty file to the drive root', async () => {
      await ali.uploadFile('empty.txt', 0);

      expect(await ali.listNames(null)).toEqual(['Folder', 'empty.txt']);
    });

    it('numbers a name that is taken', async () => {
      await ali.uploadFile('report.pdf', 1, folder.id);

      const file = await ali.uploadFile('report.pdf', 1, folder.id);

      expect(file.name).toBe('report (1).pdf');
    });

    it('makes the uploader the owner in the folder of someone else', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      const own = await mona.createFolder('Mona');

      const file = await mona.uploadFile('a.txt', 1, folder.id);

      expect(file.ownerId).toBe(own.ownerId);
      expect(await ali.listNames(folder.id)).toEqual(['a.txt']);
    });

    it('names the parts that are missing', async () => {
      const upload = await ali.startUpload(17 * MEBIBYTE);
      await sendPart(upload.parts[1]?.url ?? '', MEBIBYTE);

      const response = await ali.completeUpload(upload.id).expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'UPLOAD_INCOMPLETE', details: ['1'] },
      });
    });

    it('returns the same file when repeated, also at the same time', async () => {
      const upload = await ali.startUpload(10, folder.id);
      await sendPart(upload.parts[0]?.url ?? '', 10);

      const responses = await Promise.all([
        ali.completeUpload(upload.id),
        ali.completeUpload(upload.id),
        ali.completeUpload(upload.id),
      ]);
      const repeated = await ali.completeUpload(upload.id).expect(200);

      expect(responses.map(({ status }) => status)).toEqual([200, 200, 200]);
      const { id } = repeated.body as NodeResponseDto;
      for (const { body } of responses) {
        expect(body).toMatchObject({ id });
      }
      expect(await ali.listNames(folder.id)).toEqual(['report.pdf']);
    });

    it('goes on when an earlier request stopped halfway', async () => {
      const upload = await ali.startUpload(10, folder.id);
      await sendPart(upload.parts[0]?.url ?? '', 10);
      vi.spyOn(app.get(InsertNodeService), 'insert').mockRejectedValueOnce(
        new Error('No database'),
      );

      await ali.completeUpload(upload.id).expect(500);
      await ali.completeUpload(upload.id).expect(200);

      expect(await ali.listNames(folder.id)).toEqual(['report.pdf']);
    });

    it('is not found when the upload ended while it was assembled', async () => {
      const upload = await ali.startUpload(10);
      const storage = app.get(StorageProvider);
      const listParts = storage.listParts.bind(storage);
      vi.spyOn(storage, 'listParts').mockImplementationOnce(
        async (storageUpload) => {
          await ali.abortUpload(upload.id).expect(204);
          await storage.abortUpload(storageUpload);

          return listParts(storageUpload);
        },
      );

      await ali.completeUpload(upload.id).expect(404);
    });

    it('is not found when the upload expired while it was assembled', async () => {
      const upload = await ali.startUpload(10);
      await sendPart(upload.parts[0]?.url ?? '', 10);
      const storage = app.get(StorageProvider);
      const completeUpload = storage.completeUpload.bind(storage);
      vi.spyOn(storage, 'completeUpload').mockImplementationOnce(
        async (...parameters) => {
          await completeUpload(...parameters);
          await app
            .get(DataSource)
            .getRepository(Upload)
            .update({ id: upload.id }, { expiresAt: new Date(0) });
        },
      );

      await ali.completeUpload(upload.id).expect(404);
      expect(await ali.listNames(null)).toEqual(['Folder']);
    });

    it('checks access again', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      const upload = await mona.startUpload(10, folder.id);
      await sendPart(upload.parts[0]?.url ?? '', 10);

      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
      await mona.completeUpload(upload.id).expect(403);
      await ali.removeGrant(folder.id, mona.externalId).expect(200);
      await mona.completeUpload(upload.id).expect(404);

      expect(await ali.listNames(folder.id)).toEqual([]);
    });
  });

  describe('abort', () => {
    it('ends the upload', async () => {
      const { id } = await ali.startUpload(10);

      await ali.abortUpload(id).expect(204);

      await ali.abortUpload(id).expect(404);
      await ali.completeUpload(id).expect(404);
    });

    it('does not touch a complete file', async () => {
      const upload = await ali.startUpload(10);
      await sendPart(upload.parts[0]?.url ?? '', 10);
      await ali.completeUpload(upload.id).expect(200);

      await ali.abortUpload(upload.id).expect(404);

      expect(await ali.listNames(null)).toEqual(['Folder', 'report.pdf']);
    });

    it('lets either the abort or the completion win, never both', async () => {
      const upload = await ali.startUpload(10);
      await sendPart(upload.parts[0]?.url ?? '', 10);

      const [completion, abort] = await Promise.all([
        ali.completeUpload(upload.id),
        ali.abortUpload(upload.id),
      ]);

      expect([
        [200, 404],
        [404, 204],
      ]).toContainEqual([completion.status, abort.status]);
      expect(await ali.listNames(null)).toHaveLength(
        completion.status === 200 ? 2 : 1,
      );
    });
  });

  it('is only for the uploader', async () => {
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
    const { id } = await mona.startUpload(10, folder.id);

    await ali.post(`/uploads/${id}/parts`, { partNumbers: [1] }).expect(404);
    await ali.completeUpload(id).expect(404);
    await ali.abortUpload(id).expect(404);
    await mona.abortUpload(id).expect(204);
  });

  it('is closed after it expires', async () => {
    const { id } = await ali.startUpload(10);
    await app
      .get(DataSource)
      .getRepository(Upload)
      .update({ id }, { expiresAt: new Date(Date.now() - 1) });

    const response = await ali
      .post(`/uploads/${id}/parts`, { partNumbers: [1] })
      .expect(404);

    expect(response.body).toMatchObject({
      error: { code: 'UPLOAD_NOT_FOUND' },
    });
  });
});
