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
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { SignedPartListResponseDto } from '../../src/modules/files/uploads/dtos/signed-part-list-response.dto.js';
import type { UploadResponseDto } from '../../src/modules/files/uploads/dtos/upload-response.dto.js';
import { Upload } from '../../src/modules/files/uploads/entities/upload.entity.js';
import { StorageProvider } from '../../src/modules/storage/providers/storage.provider.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { sendPart } from '../utilities/send-part.utility.js';

const MEBIBYTE = 1024 ** 2;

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
    folder = await ali.createFolder('Folder');
  });

  async function startUpload(
    client: FilesClient,
    sizeBytes: number,
    parentId?: string,
  ): Promise<UploadResponseDto> {
    const response = await client
      .post('/uploads', { fileName: 'report.pdf', sizeBytes, parentId })
      .expect(201);

    return response.body as UploadResponseDto;
  }

  describe('start', () => {
    it('gives a URL that takes the file', async () => {
      const upload = await startUpload(ali, 10, folder.id);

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
      const upload = await startUpload(ali, 1601 * MEBIBYTE);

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
      const save = vi
        .spyOn(app.get(DataSource).getRepository(Upload), 'save')
        .mockRejectedValueOnce(new Error('No database'));

      await ali.post('/uploads', { fileName: 'a', sizeBytes: 1 }).expect(500);

      expect(abortUpload).toHaveBeenCalledOnce();
      abortUpload.mockRestore();
      save.mockRestore();
    });
  });

  describe('sign parts', () => {
    it('gives URLs for the parts that were asked for', async () => {
      const { id } = await startUpload(ali, 1601 * MEBIBYTE);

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
      const { id } = await startUpload(ali, 10);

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
        const { id } = await startUpload(ali, 10);

        await ali.post(`/uploads/${id}/parts`, { partNumbers }).expect(400);
      },
    );
  });

  describe('abort', () => {
    it('ends the upload', async () => {
      const { id, parts } = await startUpload(ali, 10);

      await ali.abortUpload(id).expect(204);

      expect(await sendPart(parts[0]?.url ?? '', 10)).toBe(404);
      await ali.abortUpload(id).expect(404);
    });

    it('can be repeated when storage fails', async () => {
      const { id } = await startUpload(ali, 10);
      vi.spyOn(app.get(StorageProvider), 'abortUpload').mockRejectedValueOnce(
        new Error('No storage'),
      );

      await ali.abortUpload(id).expect(500);
      await ali.abortUpload(id).expect(204);
    });
  });

  it('is only for the uploader', async () => {
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
    const { id } = await startUpload(mona, 10, folder.id);

    await ali.post(`/uploads/${id}/parts`, { partNumbers: [1] }).expect(404);
    await ali.abortUpload(id).expect(404);
    await mona.abortUpload(id).expect(204);
  });

  it('is closed after it expires', async () => {
    const { id } = await startUpload(ali, 10);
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
