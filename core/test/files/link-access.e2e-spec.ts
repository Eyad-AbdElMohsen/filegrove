import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

/** Ali owns the drive, Mona gets roles, Omar has only the link. */
describe('Link access', () => {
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

  function visit(path: string): Test {
    return request(app.getHttpServer()).get(`/v1/public/nodes/${path}`);
  }

  describe('without an account', () => {
    it('hides items until someone turns the link on', async () => {
      await visit(folder.id).expect(404);
      await ali.setLinkAccess(folder.id, 'viewer').expect(200);

      const response = await visit(folder.id).expect(200);

      expect(response.body).toEqual({
        id: folder.id,
        type: 'folder',
        name: 'Folder',
        sizeBytes: null,
        mimeType: null,
        updatedAt: folder.updatedAt,
      });
    });

    it('opens everything inside, and nothing above', async () => {
      await ali.setLinkAccess(child.id, 'viewer').expect(200);
      await ali.createFolder('Grandchild', child.id);

      const response = await visit(`${child.id}/children`).expect(200);

      expect(response.body).toMatchObject({ items: [{ name: 'Grandchild' }] });
      await visit(folder.id).expect(404);
    });

    it('stops when the link is turned off', async () => {
      await ali.setLinkAccess(folder.id, 'viewer').expect(200);
      await ali.setLinkAccess(folder.id, null).expect(200);

      await visit(folder.id).expect(404);
    });

    it('stops in trash and works again after restore', async () => {
      await ali.setLinkAccess(child.id, 'viewer').expect(200);
      await ali.trash(folder.id).expect(200);
      await visit(child.id).expect(404);

      await ali.restore(folder.id).expect(200);
      await visit(child.id).expect(200);
    });
  });

  describe('with an account', () => {
    it('lets link viewers read, and nothing more', async () => {
      await ali.setLinkAccess(folder.id, 'viewer').expect(200);

      expect(await omar.listNames(folder.id)).toEqual(['Child']);
      await omar.rename(child.id, 'Changed').expect(403);
    });

    it('lets link editors add and change items', async () => {
      await ali.setLinkAccess(folder.id, 'editor').expect(200);

      await omar.uploadFile('report.pdf', 5, folder.id);
      await omar.rename(child.id, 'Changed').expect(200);

      expect(await ali.listNames(folder.id)).toEqual(['Changed', 'report.pdf']);
    });

    it('does not let link editors see or change sharing', async () => {
      await ali.setLinkAccess(folder.id, 'editor').expect(200);

      await omar.get(`/nodes/${folder.id}/grants`).expect(403);
      await omar.setGrant(folder.id, mona.externalId, 'viewer').expect(403);
      await omar.get(`/nodes/${folder.id}/link-access`).expect(403);
      await omar.setLinkAccess(folder.id, null).expect(403);
    });

    it('applies the higher one of the own role and the link role', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
      await mona.rename(child.id, 'Changed').expect(403);

      await ali.setLinkAccess(folder.id, 'editor').expect(200);
      await mona.rename(child.id, 'Changed').expect(200);
    });

    it('does not tell the id of the folder above', async () => {
      await ali.setLinkAccess(child.id, 'editor').expect(200);
      const read = await omar.get(`/nodes/${child.id}`).expect(200);
      const renamed = await omar.rename(child.id, 'Changed').expect(200);
      const own = await ali.get(`/nodes/${child.id}`).expect(200);

      expect(read.body).toMatchObject({ parentId: null });
      expect(renamed.body).toMatchObject({ parentId: null });
      expect(own.body).toMatchObject({ parentId: folder.id });

      await ali.setGrant(child.id, mona.externalId, 'viewer').expect(200);
      const shared = await mona.get('/nodes?section=sharedWithMe').expect(200);

      expect(shared.body).toMatchObject({ items: [{ parentId: null }] });
    });

    it('checks many items with the same number of queries', async () => {
      const ids = await Promise.all(
        ['A', 'B', 'C'].map(async (name) => {
          const { id } = await ali.createFolder(name, folder.id);
          await ali.setLinkAccess(id, 'editor').expect(200);

          return id;
        }),
      );
      await ali.setLinkAccess(folder.id, 'editor').expect(200);

      const queriesForOne = await countQueries(() =>
        omar.move(ids.slice(0, 1), child.id).expect(200),
      );
      const queriesForMany = await countQueries(() =>
        omar.move(ids.slice(1), child.id).expect(200),
      );

      expect(queriesForMany).toBe(queriesForOne);
    });

    it('does not list link items under shared with me', async () => {
      await ali.setLinkAccess(folder.id, 'editor').expect(200);

      const response = await omar
        .get('/nodes?section=sharedWithMe')
        .expect(200);

      expect(response.body).toMatchObject({ items: [] });
    });

    it('does not let a viewer turn the link on', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);

      await mona.setLinkAccess(folder.id, 'viewer').expect(403);
    });

    it.each(['owner', 'none', undefined])(
      'rejects the role %j',
      async (role) => {
        await ali.setLinkAccess(folder.id, role).expect(400);
      },
    );
  });

  describe('inheritance', () => {
    it('lets an item be more open than its folder, never more closed', async () => {
      await ali.setLinkAccess(folder.id, 'editor').expect(200);

      const response = await ali.setLinkAccess(child.id, 'viewer').expect(200);

      expect(response.body).toEqual({
        role: 'viewer',
        effectiveRole: 'editor',
        sourceNodeId: folder.id,
      });
      await omar.rename(child.id, 'Changed').expect(200);
    });

    it('keeps the direct setting after a move and drops the inherited one', async () => {
      const direct = await ali.createFolder('Direct', folder.id);
      await ali.setLinkAccess(folder.id, 'viewer').expect(200);
      await ali.setLinkAccess(direct.id, 'viewer').expect(200);

      await ali.move([child.id, direct.id], null).expect(200);

      await visit(child.id).expect(404);
      await visit(direct.id).expect(200);
    });
  });

  describe('the person who turned it on', () => {
    beforeEach(async () => {
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      await mona.setLinkAccess(child.id, 'viewer').expect(200);
      await visit(child.id).expect(200);
    });

    it('turns it off by losing the editor role', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);

      await visit(child.id).expect(404);

      const response = await ali.get(`/nodes/${child.id}/link-access`);
      expect(response.body).toMatchObject({ role: null, effectiveRole: null });

      await ali.setLinkAccess(child.id, 'viewer').expect(200);
      await visit(child.id).expect(200);
    });

    it('turns it on again by getting the role back', async () => {
      await ali.removeGrant(folder.id, mona.externalId).expect(200);
      await visit(child.id).expect(404);

      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      await visit(child.id).expect(200);
    });

    it('cannot keep it on through the link itself', async () => {
      await mona.setLinkAccess(child.id, 'editor').expect(200);
      await ali.removeGrant(folder.id, mona.externalId).expect(200);

      await mona.get(`/nodes/${child.id}`).expect(404);
    });

    it('turns it off when suspended', async () => {
      await mona.suspend();

      await visit(child.id).expect(404);
    });
  });
});
