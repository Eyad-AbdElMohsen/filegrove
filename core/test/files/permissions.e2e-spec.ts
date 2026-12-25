import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** Ali owns the drive. Mona and Omar get roles on parts of it. */
describe('Permissions', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let omar: FilesClient;
  let folder: NodeResponseDto;
  let child: NodeResponseDto;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    [ali, mona, omar] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
      createFilesClient(app),
    ]);
    folder = await ali.createFolder('Folder');
    child = await ali.createFolder('Child', folder.id);
  });

  async function share(
    nodeId: string,
    client: FilesClient,
    role: string,
  ): Promise<void> {
    await ali.setGrant(nodeId, client.userId, role).expect(200);
  }

  describe('roles', () => {
    it('lets a viewer see everything inside, and change nothing', async () => {
      await share(folder.id, mona, 'viewer');

      expect(await mona.listNames(folder.id)).toEqual(['Child']);
      await mona.get(`/nodes/${child.id}`).expect(200);

      const responses = await Promise.all([
        mona.rename(child.id, 'New'),
        mona.post('/folders', { name: 'New', parentId: folder.id }),
        mona.move([child.id], folder.id),
        mona.group('New', [child.id]),
        mona.setGrant(child.id, omar.userId, 'viewer'),
        mona.get(`/nodes/${child.id}/grants`),
      ]);

      for (const { status, body } of responses) {
        expect(status).toBe(403);
        expect(body).toMatchObject({ error: { code: 'INSUFFICIENT_ROLE' } });
      }
    });

    it('lets an editor change items and share them', async () => {
      await share(folder.id, mona, 'editor');

      await mona.rename(child.id, 'New').expect(200);
      await mona.setGrant(child.id, omar.userId, 'viewer').expect(200);

      await omar.get(`/nodes/${child.id}`).expect(200);
      await omar.get(`/nodes/${folder.id}`).expect(404);
    });

    it('uses the nearest grant, even when it is lower', async () => {
      await share(folder.id, mona, 'editor');
      await share(child.id, mona, 'viewer');

      await mona.rename(folder.id, 'New').expect(200);
      await mona.rename(child.id, 'New').expect(403);
    });

    it('makes the creator the owner inside the drive of someone else', async () => {
      await share(folder.id, mona, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);

      await mona.removeGrant(folder.id, mona.userId).expect(200);

      const opened = await mona.get(`/nodes/${monasFolder.id}`).expect(200);
      expect(opened.body).toMatchObject({ ownerId: mona.userId });
      await mona.get(`/nodes/${folder.id}`).expect(404);
      await mona.rename(monasFolder.id, 'Still mine').expect(200);
    });

    it('makes the owner of a folder above an editor', async () => {
      await share(folder.id, mona, 'editor');
      await share(folder.id, omar, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);
      const omarsFolder = await omar.createFolder('Omar', monasFolder.id);

      await ali.rename(omarsFolder.id, 'By Ali').expect(200);
      await mona.removeGrant(folder.id, mona.userId).expect(200);
      await mona.rename(omarsFolder.id, 'By Mona').expect(200);
    });
  });

  describe('move', () => {
    it('needs the editor role on the source and the destination', async () => {
      const target = await ali.createFolder('Target');
      const inside = await ali.createFolder('Inside', child.id);
      await share(folder.id, mona, 'editor');

      await mona.move([inside.id], target.id).expect(404);
      await share(target.id, mona, 'viewer');
      await mona.move([inside.id], target.id).expect(403);
      await share(target.id, mona, 'editor');
      await share(child.id, mona, 'viewer');
      await share(inside.id, mona, 'editor');
      await mona.move([inside.id], target.id).expect(403);
      await share(child.id, mona, 'editor');
      await mona.move([inside.id], target.id).expect(200);
    });

    it('lets owners take their own items out of any folder', async () => {
      const target = await ali.createFolder('Target');
      await share(folder.id, mona, 'editor');
      await share(target.id, mona, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);
      await share(folder.id, mona, 'viewer');

      await mona.move([monasFolder.id], target.id).expect(200);
    });

    it('lets only the drive owner move to or from the root', async () => {
      const target = await ali.createFolder('Target');
      await share(folder.id, mona, 'editor');
      await share(target.id, mona, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);

      await mona.move([monasFolder.id], null).expect(403);
      await mona.move([target.id], folder.id).expect(403);
      await mona.move([target.id], null).expect(403);
      await ali.move([monasFolder.id], null).expect(200);

      await ali.rename(monasFolder.id, 'By Ali').expect(200);
      await mona.rename(monasFolder.id, 'By Mona').expect(200);
      await omar.get(`/nodes/${monasFolder.id}`).expect(404);
    });

    it('rejects a move to another drive', async () => {
      const monasFolder = await mona.createFolder('Mona');
      await share(folder.id, mona, 'editor');

      const responses = await Promise.all([
        mona.move([child.id], monasFolder.id),
        mona.move([monasFolder.id], folder.id),
        mona.move([child.id, monasFolder.id], folder.id),
      ]);

      for (const { status, body } of responses) {
        expect(status).toBe(409);
        expect(body).toMatchObject({ error: { code: 'DIFFERENT_DRIVES' } });
      }
    });

    it('keeps direct grants and follows the new parent for the rest', async () => {
      const target = await ali.createFolder('Target');
      await share(folder.id, mona, 'viewer');
      await share(child.id, omar, 'viewer');

      await ali.move([child.id], target.id).expect(200);

      await mona.get(`/nodes/${child.id}`).expect(404);
      await omar.get(`/nodes/${child.id}`).expect(200);
      await share(target.id, mona, 'viewer');
      await mona.get(`/nodes/${child.id}`).expect(200);
    });

    it('checks many items with the same number of queries', async () => {
      const target = await ali.createFolder('Target');
      await share(folder.id, mona, 'editor');
      await share(target.id, mona, 'editor');
      const ids = await Promise.all(
        Array.from({ length: 10 }, async (_item, index) => {
          const item = await ali.createFolder(index.toString(), folder.id);

          return item.id;
        }),
      );

      const forOne = await countQueries(() => mona.move([child.id], target.id));
      const forMany = await countQueries(() => mona.move(ids, target.id));

      expect(forMany).toBe(forOne);
      expect(await mona.listNames(target.id)).toHaveLength(11);
    });
  });
});
