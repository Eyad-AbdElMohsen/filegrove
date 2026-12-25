import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { getStoredUserId } from '../utilities/get-stored-user-id.utility.js';

/** Ali owns the drive. Mona owns one folder inside it. */
describe('Trash', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let alisChild: NodeResponseDto;
  let monasChild: NodeResponseDto;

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
    await ali.setGrant(folder.id, mona.userId, 'editor').expect(200);
    alisChild = await ali.createFolder('Ali', folder.id);
    monasChild = await mona.createFolder('Mona', folder.id);
  });

  describe('move to trash', () => {
    it('is only for the item owner', async () => {
      await mona.trash(alisChild.id).expect(403);
      await ali.trash(monasChild.id).expect(403);
      await mona.trash(monasChild.id).expect(200);

      expect(await mona.listTrash()).toEqual(['Mona']);
      expect(await ali.listTrash()).toEqual([]);
      expect(await ali.listNames(folder.id)).toEqual(['Ali']);
    });

    it('hides the contents from everyone but their owners', async () => {
      await ali.trash(folder.id).expect(200);

      await mona.get(`/nodes/${folder.id}`).expect(404);
      await mona.get(`/nodes/${alisChild.id}`).expect(404);
      await mona.get(`/nodes/${monasChild.id}`).expect(200);
      await ali.get(`/nodes/${monasChild.id}`).expect(404);
      expect(await ali.listNames(folder.id)).toEqual(['Ali']);
      expect(await ali.listNames(null)).toEqual([]);
      const shared = await mona.get('/nodes?section=sharedWithMe').expect(200);
      expect(shared.body).toMatchObject({ items: [] });
    });

    it('hides a shared item when a folder above it is in trash', async () => {
      await ali.setGrant(alisChild.id, mona.userId, 'viewer').expect(200);
      await ali.trash(folder.id).expect(200);

      const shared = await mona.get('/nodes?section=sharedWithMe').expect(200);

      expect(shared.body).toMatchObject({ items: [] });
    });

    it('frees the name', async () => {
      await ali.trash(folder.id).expect(200);

      expect((await ali.createFolder('Folder')).name).toBe('Folder');
    });

    it('allows no change to an item in trash', async () => {
      const target = await ali.createFolder('Target');
      await ali.trash(folder.id).expect(200);

      const responses = await Promise.all([
        ali.rename(alisChild.id, 'New'),
        ali.post('/folders', { name: 'New', parentId: folder.id }),
        ali.move([alisChild.id], target.id),
        ali.move([target.id], folder.id),
        ali.group('New', [alisChild.id]),
        ali.setGrant(folder.id, mona.userId, 'viewer'),
        ali.trash(alisChild.id),
      ]);

      for (const { status, body } of responses) {
        expect(status).toBe(409);
        expect(body).toMatchObject({ error: { code: 'IN_TRASH' } });
      }
    });

    it('lists the newest first, page by page', async () => {
      await ali.trash(alisChild.id).expect(200);
      await ali.trash(folder.id).expect(200);

      const first = await ali.get('/nodes?section=trash&limit=1').expect(200);
      const { items, nextCursor } = first.body as {
        items: NodeResponseDto[];
        nextCursor: string;
      };
      const second = await ali
        .get(`/nodes?section=trash&limit=1&cursor=${nextCursor}`)
        .expect(200);

      expect(items[0]?.name).toBe('Folder');
      expect(second.body).toMatchObject({
        items: [{ name: 'Ali' }],
        nextCursor: null,
      });
    });
  });

  it('lists items that went to trash with the folder of someone else', async () => {
    await mona.createFolder('Inside', monasChild.id);
    await ali.trash(folder.id).expect(200);

    expect(await mona.listTrash()).toEqual(['Mona']);
    expect(await ali.listTrash()).toEqual(['Folder']);
  });

  describe('restore', () => {
    it('keeps the name of a child restored with its folder', async () => {
      await ali.trash(folder.id).expect(200);

      await ali.restore(folder.id, alisChild.id).expect(200);

      expect(await ali.listNames(folder.id)).toEqual(['Ali', 'Mona']);
    });

    it('puts an item back with its sharing', async () => {
      await ali.trash(folder.id).expect(200);
      await ali.restore(folder.id).expect(200);

      expect(await ali.listNames(null)).toEqual(['Folder']);
      expect(await mona.listNames(folder.id)).toEqual(['Ali', 'Mona']);
      expect(await ali.listTrash()).toEqual([]);
    });

    it('numbers a name that is taken by now', async () => {
      await ali.trash(folder.id).expect(200);
      await ali.createFolder('Folder');

      const response = await ali.restore(folder.id).expect(200);

      expect(response.body).toMatchObject({ items: [{ name: 'Folder (1)' }] });
    });

    it('names the own folder to restore first', async () => {
      await ali.trash(alisChild.id).expect(200);
      await ali.trash(folder.id).expect(200);

      const response = await ali.restore(alisChild.id).expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'PARENT_IN_TRASH', details: [folder.id] },
      });
      await ali.restore(alisChild.id, folder.id).expect(200);
      expect(await ali.listNames(folder.id)).toEqual(['Ali', 'Mona']);
    });

    it("moves an item out of someone else's trashed folder", async () => {
      const inside = await mona.createFolder('Inside', monasChild.id);
      const takenName = await mona.createFolder('Mona');
      await mona.trash(monasChild.id).expect(200);
      await ali.trash(folder.id).expect(200);

      await mona.restore(monasChild.id).expect(200);

      expect(await mona.listNames(null)).toEqual([takenName.name, 'Mona (1)']);
      await mona.move([inside.id], null).expect(200);
      await ali.restore(folder.id).expect(200);
      expect(await ali.listNames(folder.id)).toEqual(['Ali']);
      await ali.get(`/nodes/${monasChild.id}`).expect(404);
    });

    it('refuses an item that is not in trash', async () => {
      const response = await ali.restore(folder.id).expect(409);

      expect(response.body).toMatchObject({ error: { code: 'NOT_IN_TRASH' } });
    });

    it('runs the same number of queries for one item and for many', async () => {
      const ids = await Promise.all(
        Array.from({ length: 10 }, async (_item, index) => {
          const item = await ali.createFolder(index.toString());

          return item.id;
        }),
      );
      await ali.trash(folder.id, ...ids).expect(200);

      const forOne = await countQueries(() => ali.restore(folder.id));
      const forMany = await countQueries(() => ali.restore(...ids));

      expect(forMany).toBe(forOne);
      expect(await ali.listNames(null)).toHaveLength(11);
    });
  });

  describe('delete for good', () => {
    it('numbers returned items that share a name', async () => {
      const other = await ali.createFolder('Other');
      await ali.setGrant(other.id, mona.userId, 'editor').expect(200);
      await mona.createFolder('Mona', other.id);
      await mona.createFolder('Mona (1)');
      await ali.trash(folder.id, other.id).expect(200);

      await ali.delete(folder.id, other.id).expect(204);

      expect(await mona.listNames(null)).toEqual([
        'Mona',
        'Mona (1)',
        'Mona (2)',
      ]);
    });

    it('deletes own items and returns the rest to their owners', async () => {
      const alisInside = await mona.createFolder('Inside', monasChild.id);
      await ali.trash(folder.id).expect(200);

      await ali.delete(folder.id).expect(204);

      expect(await ali.listTrash()).toEqual([]);
      await ali.get(`/nodes/${folder.id}`).expect(404);
      await ali.get(`/nodes/${alisChild.id}`).expect(404);
      expect(await mona.listNames(null)).toEqual(['Mona']);
      expect(await mona.listNames(monasChild.id)).toEqual([alisInside.name]);
    });

    it('needs an own item that is in trash', async () => {
      await ali.delete(folder.id).expect(409);
      await mona.delete(folder.id).expect(403);
      await ali.trash(folder.id).expect(200);
      await mona.delete(folder.id).expect(404);
    });

    it('records what was deleted and what was returned', async () => {
      await ali.trash(folder.id).expect(200);
      await ali.delete(folder.id).expect(204);

      const events = await app.get(DataSource).query<object[]>(
        `SELECT "action", "nodeIds" FROM "auditEvents"
         WHERE "actorId" = $1 AND "action" IN ('nodesReturned', 'nodesDeleted')
         ORDER BY "action"`,
        [await getStoredUserId(app, ali.userId)],
      );

      expect(events).toEqual([
        { action: 'nodesDeleted', nodeIds: [folder.id] },
        { action: 'nodesReturned', nodeIds: [monasChild.id] },
      ]);
    });
  });
});
