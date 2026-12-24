import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { StoredFilePageResponseDto } from '../../src/modules/files/quota/dtos/stored-file-page-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

describe('Storage page', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;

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
  });

  async function listFiles(
    client: FilesClient,
    query = '',
  ): Promise<StoredFilePageResponseDto> {
    const response = await client.get(`/storage/files?${query}`).expect(200);

    return response.body as StoredFilePageResponseDto;
  }

  describe('quota', () => {
    it('counts files and open uploads', async () => {
      await ali.setStorageLimit(100);
      await ali.uploadFile('a.txt', 30);
      await ali.startUpload(20);

      const response = await ali.get('/storage/usage').expect(200);

      expect(response.body).toEqual({
        limitBytes: 100,
        usedBytes: 30,
        reservedBytes: 20,
        remainingBytes: 50,
      });
    });

    it('takes a file that fits exactly, and nothing more', async () => {
      await ali.setStorageLimit(10);
      await ali.uploadFile('a.txt', 10);

      const response = await ali
        .post('/uploads', { fileName: 'b.txt', sizeBytes: 1 })
        .expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'QUOTA_EXCEEDED' },
      });
      await ali.uploadFile('empty.txt', 0);
    });

    it('never passes the limit with uploads at the same time', async () => {
      await ali.setStorageLimit(35);

      const responses = await Promise.all(
        Array.from({ length: 10 }, () =>
          ali.post('/uploads', { fileName: 'a.txt', sizeBytes: 10 }),
        ),
      );

      const started = responses.filter(({ status }) => status === 201);
      expect(started).toHaveLength(3);
    });

    it('charges the uploader, not the owner of the folder', async () => {
      const folder = await ali.createFolder('Folder');
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);

      await mona.uploadFile('a.txt', 10, folder.id);

      const alis = await ali.get('/storage/usage').expect(200);
      const monas = await mona.get('/storage/usage').expect(200);
      expect(alis.body).toMatchObject({ usedBytes: 0 });
      expect(monas.body).toMatchObject({ usedBytes: 10 });
    });

    it('counts trash until it is deleted for good', async () => {
      const file = await ali.uploadFile('a.txt', 10);

      await ali.trash(file.id).expect(200);
      const inTrash = await ali.get('/storage/usage').expect(200);
      await ali.delete(file.id).expect(204);
      const deleted = await ali.get('/storage/usage').expect(200);

      expect(inTrash.body).toMatchObject({ usedBytes: 10 });
      expect(deleted.body).toMatchObject({ usedBytes: 0 });
    });

    it('frees the space of an aborted upload', async () => {
      await ali.setStorageLimit(10);
      const { id } = await ali.startUpload(10);

      await ali.abortUpload(id).expect(204);

      await ali.startUpload(10);
    });

    it('shows no space left when the limit is below the usage', async () => {
      await ali.uploadFile('a.txt', 10);
      await ali.setStorageLimit(5);

      const response = await ali.get('/storage/usage').expect(200);

      expect(response.body).toMatchObject({ remainingBytes: 0 });
    });
  });

  describe('files', () => {
    it('lists own files everywhere, with their location', async () => {
      const shared = await ali.createFolder('Shared');
      await ali.setGrant(shared.id, mona.externalId, 'editor').expect(200);
      await ali.uploadFile('of-ali.txt', 50, shared.id);
      const trash = await mona.createFolder('Trash');
      await mona.uploadFile('in-trash.txt', 30, trash.id);
      await mona.uploadFile('shared.txt', 20, shared.id);
      await mona.uploadFile('root.txt', 10);
      await mona.trash(trash.id).expect(200);

      const { items } = await listFiles(mona);

      expect(items).toMatchObject([
        {
          file: { name: 'in-trash.txt', sizeBytes: 30 },
          folderName: 'Trash',
          isInOwnDrive: true,
          isInTrash: true,
        },
        {
          file: { name: 'shared.txt' },
          folderName: 'Shared',
          isInOwnDrive: false,
          isInTrash: false,
        },
        {
          file: { name: 'root.txt' },
          folderName: null,
          isInOwnDrive: true,
          isInTrash: false,
        },
      ]);
    });

    it('hides the name of a folder the user lost access to', async () => {
      const shared = await ali.createFolder('Secret');
      await ali.setGrant(shared.id, mona.externalId, 'editor').expect(200);
      await mona.uploadFile('a.txt', 1, shared.id);
      await ali.removeGrant(shared.id, mona.externalId).expect(200);

      const { items } = await listFiles(mona);

      expect(items).toMatchObject([
        { file: { name: 'a.txt' }, folderName: null },
      ]);
    });

    it.each([
      ['desc', ['c', 'b', 'a']],
      ['asc', ['a', 'b', 'c']],
    ])('sorts by size %s, page by page', async (order, expected) => {
      await ali.uploadFile('b', 2);
      await ali.uploadFile('c', 3);
      await ali.uploadFile('a', 1);

      const first = await listFiles(ali, `order=${order}&limit=2`);
      const second = await listFiles(
        ali,
        `order=${order}&limit=2&cursor=${first.nextCursor ?? ''}`,
      );

      const names = [...first.items, ...second.items].map(
        ({ file }) => file.name,
      );
      expect(names).toEqual(expected);
      expect(second.nextCursor).toBeNull();
    });

    it('keeps files of the same size apart between pages', async () => {
      await Promise.all(['a', 'b', 'c'].map((name) => ali.uploadFile(name, 1)));

      const first = await listFiles(ali, 'limit=2');
      const second = await listFiles(
        ali,
        `limit=2&cursor=${first.nextCursor ?? ''}`,
      );

      const names = [...first.items, ...second.items].map(
        ({ file }) => file.name,
      );
      expect(names.toSorted()).toEqual(['a', 'b', 'c']);
    });

    it('refuses an unknown order and a wrong cursor', async () => {
      await ali.get('/storage/files?order=name').expect(400);
      await ali.get('/storage/files?cursor=x').expect(400);
    });

    it('runs the same number of queries for one file and for many', async () => {
      const folder = await ali.createFolder('Folder');
      const countPageQueries = (fileCount: number): Promise<number> =>
        countQueries(() =>
          ali
            .get('/storage/files')
            .expect(200)
            .expect(({ body }) => {
              expect((body as { items: unknown[] }).items).toHaveLength(
                fileCount,
              );
            }),
        );
      await ali.uploadFile('0', 1, folder.id);
      const forOne = await countPageQueries(1);
      await Promise.all(
        ['1', '2', '3', '4'].map((name) => ali.uploadFile(name, 1, folder.id)),
      );

      const forMany = await countPageQueries(5);

      expect(forMany).toBe(forOne);
    });
  });
});
