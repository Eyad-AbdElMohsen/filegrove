import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodePageResponseDto } from '../../src/modules/files/nodes/dtos/node-page-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { getStoredUserId } from '../utilities/get-stored-user-id.utility.js';

describe('Folders', () => {
  let app: INestApplication<App>;
  let client: FilesClient;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    client = await createFilesClient(app);
  });

  describe('create', () => {
    it('creates at the root and inside a folder', async () => {
      const parent = await client.createFolder('Work');
      const child = await client.createFolder('Reports', parent.id);

      expect(parent.parentId).toBeNull();
      expect(child.parentId).toBe(parent.id);
      expect(await client.listNames(null)).toEqual(['Work']);
      expect(await client.listNames(parent.id)).toEqual(['Reports']);
    });

    it('numbers a taken name', async () => {
      await client.createFolder('Work');
      await client.createFolder('Work');
      const third = await client.createFolder('Work');

      expect(third.name).toBe('Work (2)');
    });

    it('gives every parallel request its own name', async () => {
      const folders = await Promise.all(
        Array.from({ length: 10 }, () => client.createFolder('Work')),
      );

      expect(new Set(folders.map(({ name }) => name)).size).toBe(10);
    });

    it.each([
      '',
      '  ',
      '.',
      '..',
      'a/b',
      'a\\b',
      'a\nb',
      'a\ud800',
      'a'.repeat(256),
    ])('rejects the name %j', async (name) => {
      await client.post('/folders', { name }).expect(400);
    });

    it('rejects a missing parent', async () => {
      const response = await client
        .post('/folders', { name: 'Work', parentId: randomUUID() })
        .expect(404);

      expect(response.body).toMatchObject({
        error: { code: 'NODE_NOT_FOUND' },
      });
    });
  });

  describe('list', () => {
    it('pages through every folder once, in order', async () => {
      await Promise.all(
        ['c', 'a', 'e', 'b', 'd'].map((name) => client.createFolder(name)),
      );

      const first = await client.get('/nodes?section=myFiles&limit=2');
      const firstPage = first.body as NodePageResponseDto;
      const second = await client.get(
        `/nodes?section=myFiles&limit=3&cursor=${firstPage.nextCursor ?? ''}`,
      );
      const secondPage = second.body as NodePageResponseDto;

      expect(
        [...firstPage.items, ...secondPage.items].map(({ name }) => name),
      ).toEqual(['a', 'b', 'c', 'd', 'e']);
      expect(secondPage.nextCursor).toBeNull();
    });

    it('continues from the last folder into the files', async () => {
      const folder = await client.createFolder('Work');
      await client.createFolder('z', folder.id);
      await app.get(DataSource).query(
        `INSERT INTO "nodes"
           ("treeOwnerId", "ownerId", "parentId", "containerId", "type", "name", "depth", "fileId", "mimeType", "sizeBytes")
         SELECT $1, $1, $2, $2, 'file', "name", 2, gen_random_uuid(), 'text/plain', 1
         FROM unnest(ARRAY['b', 'a']) AS "name"`,
        [await getStoredUserId(app, client.userId), folder.id],
      );
      const path = `/nodes/${folder.id}/children?limit=1`;

      const first = (await client.get(path)).body as NodePageResponseDto;
      const second = (
        await client.get(`${path}&cursor=${first.nextCursor ?? ''}`)
      ).body as NodePageResponseDto;
      const third = (
        await client.get(`${path}&cursor=${second.nextCursor ?? ''}`)
      ).body as NodePageResponseDto;

      expect([first, second, third].map(({ items }) => items[0]?.name)).toEqual(
        ['z', 'a', 'b'],
      );
      expect(third.nextCursor).toBeNull();
    });

    it.each(['nonsense', 'WyJhIl0', 'WzEsMl0', 'WyJ4IiwieiJd'])(
      'rejects the cursor %j',
      async (cursor) => {
        const response = await client
          .get(`/nodes?section=myFiles&cursor=${cursor}`)
          .expect(400);

        expect(response.body).toMatchObject({
          error: { code: 'INVALID_CURSOR' },
        });
      },
    );

    it('runs the same number of queries for a longer page', async () => {
      const folder = await client.createFolder('Work');
      await client.createFolder('First', folder.id);
      const countPageQueries = (itemCount: number): Promise<number> =>
        countQueries(() =>
          client
            .get(`/nodes/${folder.id}/children`)
            .expect(200)
            .expect(({ body }) => {
              expect((body as NodePageResponseDto).items).toHaveLength(
                itemCount,
              );
            }),
        );
      await countPageQueries(1);

      const forOne = await countPageQueries(1);
      await Promise.all(
        Array.from({ length: 10 }, () =>
          client.createFolder('More', folder.id),
        ),
      );
      const forMany = await countPageQueries(11);

      expect(forOne).toBeGreaterThan(0);
      expect(forMany).toBe(forOne);
    });

    it.each(['', '?section=other', '?section=myFiles&limit=101'])(
      'rejects the query %j',
      async (query) => {
        await client.get(`/nodes${query}`).expect(400);
      },
    );
  });

  describe('rename', () => {
    it('renames, and numbers a taken name', async () => {
      await client.createFolder('Work');
      const folder = await client.createFolder('Home');

      const renamed = await client.rename(folder.id, 'Private').expect(200);
      const numbered = await client.rename(folder.id, 'Work').expect(200);

      expect(renamed.body).toMatchObject({ name: 'Private' });
      expect(numbered.body).toMatchObject({ name: 'Work (1)' });
    });

    it('does not count its own name as taken', async () => {
      await client.createFolder('Work');
      const folder = await client.createFolder('Work');

      const response = await client.rename(folder.id, 'Work').expect(200);

      expect(response.body).toMatchObject({ name: 'Work (1)' });
    });

    it('keeps the name when it does not change', async () => {
      const folder = await client.createFolder('Work');

      const response = await client.rename(folder.id, 'Work').expect(200);

      expect(response.body).toMatchObject({ name: 'Work' });
    });
  });

  it('hides everything from other users', async () => {
    const folder = await client.createFolder('Work');
    const other = await createFilesClient(app);

    const responses = await Promise.all([
      other.get(`/nodes/${folder.id}`),
      other.get(`/nodes/${folder.id}/children`),
      other.rename(folder.id, 'Mine'),
      other.move([folder.id], null),
      other.post('/folders', { name: 'Mine', parentId: folder.id }),
    ]);

    expect(responses.map(({ status }) => status)).toEqual([
      404, 404, 404, 404, 404,
    ]);
    expect(await other.listNames(null)).toEqual([]);
  });

  describe('audit events', () => {
    it('records each change once', async () => {
      const folder = await client.createFolder('Work');
      await client.rename(folder.id, 'Home').expect(200);

      const events = await app
        .get(DataSource)
        .query<object[]>(
          `SELECT "action", "actorId", "metadata" FROM "auditEvents" WHERE $1 = ANY("nodeIds") ORDER BY "createdAt"`,
          [folder.id],
        );

      const actorId = await getStoredUserId(app, client.userId);
      expect(events).toEqual([
        { action: 'folderCreated', actorId, metadata: {} },
        {
          action: 'nodeRenamed',
          actorId,
          metadata: { previousName: 'Work', name: 'Home' },
        },
      ]);
    });

    it.each([
      `UPDATE "auditEvents" SET "action" = 'x'`,
      `DELETE FROM "auditEvents"`,
      `TRUNCATE "auditEvents"`,
    ])('refuses %s', async (statement) => {
      await expect(app.get(DataSource).query(statement)).rejects.toThrow(
        /append-only/,
      );
    });
  });
});
