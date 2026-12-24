import { randomUUID } from 'node:crypto';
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
import type { MemberPageResponseDto } from '../../src/modules/files/sharing/dtos/member-page-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** Ali owns the drive. Mona and Omar get roles on parts of it. */
describe('Sharing', () => {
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
    await ali.setGrant(nodeId, client.externalId, role).expect(200);
  }

  describe('grants', () => {
    it.each(['owner', 'admin', ''])('rejects the role %j', async (role) => {
      await ali.setGrant(folder.id, mona.externalId, role).expect(400);
    });

    it('rejects an unknown user', async () => {
      const response = await ali
        .setGrant(folder.id, randomUUID(), 'viewer')
        .expect(404);

      expect(response.body).toMatchObject({
        error: { code: 'USER_NOT_FOUND' },
      });
    });

    it.each(['known', 'unknown'])(
      'hides the item and whether a %s user exists',
      async (target) => {
        const externalId = target === 'known' ? omar.externalId : randomUUID();
        const response = await mona
          .setGrant(folder.id, externalId, 'viewer')
          .expect(404);

        expect(response.body).toMatchObject({
          error: { code: 'NODE_NOT_FOUND' },
        });
      },
    );

    it('does not change the role of the drive owner or item owner', async () => {
      await share(folder.id, mona, 'editor');
      await share(folder.id, omar, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);

      const responses = await Promise.all([
        omar.setGrant(monasFolder.id, ali.externalId, 'viewer'),
        omar.setGrant(monasFolder.id, mona.externalId, 'viewer'),
        omar.removeGrant(monasFolder.id, ali.externalId),
        omar.removeGrant(monasFolder.id, mona.externalId),
      ]);

      for (const { status, body } of responses) {
        expect(status).toBe(409);
        expect(body).toMatchObject({ error: { code: 'OWNER_ROLE_FIXED' } });
      }
    });

    it('returns the inherited role after a direct role is removed', async () => {
      await share(folder.id, mona, 'viewer');
      await share(child.id, mona, 'editor');

      const response = await ali
        .removeGrant(child.id, mona.externalId)
        .expect(200);

      expect(response.body).toEqual({
        role: 'viewer',
        sourceNodeId: folder.id,
      });
    });

    it('returns no role when nothing is left', async () => {
      await share(child.id, mona, 'editor');

      const response = await ali
        .removeGrant(child.id, mona.externalId)
        .expect(200);

      expect(response.body).toEqual({ role: null, sourceNodeId: null });
      await mona.get(`/nodes/${child.id}`).expect(404);
    });

    it('refuses to remove an inherited role, and names the folder', async () => {
      await share(folder.id, mona, 'viewer');

      const response = await ali
        .removeGrant(child.id, mona.externalId)
        .expect(409);

      expect(response.body).toMatchObject({
        error: { code: 'INHERITED_ROLE', details: [folder.id] },
      });
    });

    it('returns 404 when the user has no role', async () => {
      const response = await ali
        .removeGrant(child.id, mona.externalId)
        .expect(404);

      expect(response.body).toMatchObject({
        error: { code: 'GRANT_NOT_FOUND' },
      });
    });

    it('lets a viewer remove only their own role', async () => {
      await share(folder.id, mona, 'viewer');
      await share(folder.id, omar, 'viewer');

      await mona.removeGrant(folder.id, omar.externalId).expect(403);
      await mona.removeGrant(folder.id, mona.externalId).expect(200);

      await mona.get(`/nodes/${folder.id}`).expect(404);
    });

    it('removes an old grant hidden by ownership of a folder above', async () => {
      await share(folder.id, mona, 'editor');
      const monasFolder = await mona.createFolder('Mona', folder.id);
      await share(child.id, mona, 'viewer');
      await share(child.id, mona, 'editor');
      await ali.move([child.id], monasFolder.id).expect(200);

      const removed = await ali
        .removeGrant(child.id, mona.externalId)
        .expect(200);
      expect(removed.body).toEqual({
        role: 'editor',
        sourceNodeId: monasFolder.id,
      });

      await ali.move([child.id], null).expect(200);
      await mona.get(`/nodes/${child.id}`).expect(404);
    });

    it('rejects a write that waited while its role was removed', async () => {
      await share(folder.id, mona, 'editor');
      const queryRunner = app.get(DataSource).createQueryRunner();
      const driveKey = `hashtextextended('drive:' || $1, 0)`;

      try {
        await queryRunner.startTransaction();
        await queryRunner.query(`SELECT pg_advisory_xact_lock(${driveKey})`, [
          folder.ownerId,
        ]);
        const waitingRename = mona
          .rename(folder.id, 'New')
          .then(({ status }) => status);
        await vi.waitFor(async () => {
          const waitingLocks: unknown = await queryRunner.query(
            `SELECT 1 FROM pg_locks
             WHERE "locktype" = 'advisory' AND NOT "granted"
               AND ("classid"::bigint << 32) | "objid"::bigint = ${driveKey}`,
            [folder.ownerId],
          );
          expect(waitingLocks).toHaveLength(1);
        });
        await queryRunner.query(
          `DELETE FROM "nodeGrants" WHERE "nodeId" = $1`,
          [folder.id],
        );
        await queryRunner.commitTransaction();

        expect(await waitingRename).toBe(404);
        expect(await ali.listNames(null)).toEqual(['Folder']);
      } finally {
        await queryRunner.release();
      }
    });

    it('survives more parallel changes than there are connections', async () => {
      const responses = await Promise.all(
        Array.from({ length: 30 }, (_item, index) =>
          ali.setGrant(
            folder.id,
            mona.externalId,
            index % 2 === 0 ? 'viewer' : 'editor',
          ),
        ),
      );

      expect(new Set(responses.map(({ status }) => status))).toEqual(
        new Set([200]),
      );
    });

    it('lists direct and inherited access, page by page', async () => {
      await share(folder.id, mona, 'viewer');
      await share(child.id, omar, 'editor');
      const path = `/nodes/${child.id}/grants?limit=2`;

      const first = (await ali.get(path).expect(200))
        .body as MemberPageResponseDto;
      const second = (
        await ali.get(`${path}&cursor=${first.nextCursor ?? ''}`).expect(200)
      ).body as MemberPageResponseDto;

      const members = [...first.items, ...second.items];
      expect(members).toHaveLength(3);
      expect(members).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            externalId: ali.externalId,
            role: 'owner',
            sourceNodeId: child.id,
          }),
          expect.objectContaining({
            externalId: mona.externalId,
            role: 'viewer',
            sourceNodeId: folder.id,
          }),
          expect.objectContaining({
            externalId: omar.externalId,
            role: 'editor',
            sourceNodeId: child.id,
          }),
        ]),
      );
      expect(second.nextCursor).toBeNull();
    });

    it('records who changed which role', async () => {
      await share(folder.id, mona, 'viewer');
      await ali.removeGrant(folder.id, mona.externalId).expect(200);

      const events = await app.get(DataSource).query<object[]>(
        `SELECT "action", "metadata" - 'userId' AS "metadata"
         FROM "auditEvents"
         WHERE $1 = ANY("nodeIds") AND "action" LIKE 'grant%'
         ORDER BY "createdAt"`,
        [folder.id],
      );

      expect(events).toEqual([
        {
          action: 'grantSet',
          metadata: { role: 'viewer', previousRole: null },
        },
        { action: 'grantRemoved', metadata: { previousRole: 'viewer' } },
      ]);
    });
  });

  describe('Shared with me', () => {
    async function listShared(
      client: FilesClient,
      query = '',
    ): Promise<{ names: string[]; nextCursor: string | null }> {
      const response = await client
        .get(`/nodes?section=sharedWithMe${query}`)
        .expect(200);
      const { items, nextCursor } = response.body as {
        items: NodeResponseDto[];
        nextCursor: string | null;
      };

      return { names: items.map(({ name }) => name), nextCursor };
    }

    it('lists direct shares, newest first, page by page', async () => {
      const other = await ali.createFolder('Other');
      await share(folder.id, mona, 'viewer');
      await share(child.id, mona, 'viewer');
      await share(other.id, mona, 'editor');

      const first = await listShared(mona, '&limit=2');
      const second = await listShared(
        mona,
        `&limit=2&cursor=${first.nextCursor ?? ''}`,
      );

      expect(first.names).toEqual(['Other', 'Child']);
      expect(second).toEqual({ names: ['Folder'], nextCursor: null });
      expect((await listShared(ali)).names).toEqual([]);
      expect(await mona.listNames(null)).toEqual([]);
    });

    it('rejects a cursor from another section', async () => {
      await ali.createFolder('Other');
      const response = await ali.get('/nodes?section=myFiles&limit=1');
      const { nextCursor } = response.body as { nextCursor: string };

      await ali
        .get(`/nodes?section=sharedWithMe&cursor=${nextCursor}`)
        .expect(400);
    });
  });
});
