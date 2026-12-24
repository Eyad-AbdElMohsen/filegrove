import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { ShareLinkPageResponseDto } from '../../src/modules/files/share-links/dtos/share-link-page-response.dto.js';
import type { ShareLinkResponseDto } from '../../src/modules/files/share-links/dtos/share-link-response.dto.js';
import type { VisitResponseDto } from '../../src/modules/files/share-links/dtos/visit-response.dto.js';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

/** Ali owns the drive, Mona edits it, visitors have no account. */
describe('Share links', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let child: NodeResponseDto;
  let visitorNumber = 0;

  beforeAll(async () => {
    process.env.TRUSTED_PROXY_COUNT = '1';
    app = await createTestApplication();
  });

  afterAll(async () => {
    delete process.env.TRUSTED_PROXY_COUNT;
    await app.close();
  });

  beforeEach(async () => {
    visitorNumber += 1;
    [ali, mona] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
    folder = await ali.createFolder('Folder');
    child = await ali.createFolder('Child', folder.id);
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
  });

  async function createLink(
    client: FilesClient,
    nodeId: string,
    options: object = {},
  ): Promise<ShareLinkResponseDto> {
    const response = await client
      .post(`/nodes/${nodeId}/share-links`, { allowDownload: true, ...options })
      .expect(201);

    return response.body as ShareLinkResponseDto;
  }

  /** Every test has its own address, so the tests do not use up one limit. */
  function open(token: string, password?: string | null): Test {
    return request(app.getHttpServer())
      .post('/v1/public/share-links/open')
      .set('X-Forwarded-For', `10.0.0.${String(visitorNumber)}`)
      .send({ token, password });
  }

  async function startVisit(token: string, password?: string): Promise<string> {
    const response = await open(token, password).expect(200);

    return (response.body as VisitResponseDto).visitorToken;
  }

  function read(visitorToken: string, path: string): Test {
    return request(app.getHttpServer())
      .get(`/v1/public/share-links/nodes/${path}`)
      .set('Authorization', `Bearer ${visitorToken}`);
  }

  describe('opening', () => {
    it('shows the item and what is inside it', async () => {
      const { token } = await createLink(ali, folder.id, {
        allowDownload: false,
      });

      const response = await open(token).expect(200);

      expect(response.body).toMatchObject({
        allowDownload: false,
        node: { id: folder.id, name: 'Folder' },
      });
      expect(response.body).not.toHaveProperty('node.ownerId');

      const { visitorToken } = response.body as VisitResponseDto;
      const page = await read(visitorToken, `${folder.id}/children`).expect(
        200,
      );

      expect(page.body).toMatchObject({ items: [{ name: 'Child' }] });
      await read(visitorToken, child.id).expect(200);
    });

    it('does not show anything outside the item', async () => {
      const { token } = await createLink(ali, child.id);
      const sibling = await ali.createFolder('Sibling', folder.id);
      const visitorToken = await startVisit(token);

      await read(visitorToken, folder.id).expect(404);
      await read(visitorToken, sibling.id).expect(404);
    });

    it('asks for the password', async () => {
      const { token, hasPassword } = await createLink(ali, folder.id, {
        password: 'open sesame',
      });

      const missing = await open(token).expect(401);
      const wrong = await open(token, 'guess').expect(401);

      expect(hasPassword).toBe(true);
      expect(missing.body).toMatchObject({
        error: { code: 'PASSWORD_REQUIRED' },
      });
      expect(wrong.body).toMatchObject({ error: { code: 'WRONG_PASSWORD' } });
      await open(token, null).expect(400);
      await open(token, 'open sesame').expect(200);
    });

    it('refuses a changed token', async () => {
      const first = await createLink(ali, folder.id);
      const second = await createLink(ali, folder.id);
      const signature = second.token.split('.')[1] ?? '';

      await open(`${first.id}.${signature}`).expect(404);
      await open('not-a-token').expect(400);
    });

    it('limits attempts by address', async () => {
      const { token } = await createLink(ali, folder.id, {
        password: 'open sesame',
      });

      await Promise.all(
        Array.from({ length: 20 }, () => open(token).expect(401)),
      );

      const response = await open(token, 'open sesame').expect(429);

      expect(response.body).toMatchObject({
        error: { code: 'TOO_MANY_REQUESTS' },
      });
    });

    it.each(['', 'wrong'])('refuses the visitor token %j', async (token) => {
      const response = await read(token, folder.id).expect(401);

      expect(response.body).toMatchObject({
        error: { code: 'INVALID_VISITOR_TOKEN' },
      });
    });

    it('does not accept a visitor token as a user token', async () => {
      const { token } = await createLink(ali, folder.id);
      const visitorToken = await startVisit(token);

      await request(app.getHttpServer())
        .get(`/v1/nodes/${folder.id}`)
        .set('Authorization', `Bearer ${visitorToken}`)
        .expect(401);
    });
  });

  describe('stopping', () => {
    async function expectStopped(
      token: string,
      visitorToken: string,
    ): Promise<void> {
      await open(token).expect(404);
      await read(visitorToken, child.id).expect(401);
    }

    it('stops when the creator is no longer an editor', async () => {
      const { token, id } = await createLink(mona, child.id);
      const visitorToken = await startVisit(token);

      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);

      await expectStopped(token, visitorToken);
      const response = await ali.get(`/nodes/${child.id}/share-links`);
      expect(response.body).toMatchObject({ items: [{ id, isActive: false }] });

      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
      await open(token).expect(200);
      await read(visitorToken, child.id).expect(200);
    });

    it('stops when the creator is suspended', async () => {
      const { token } = await createLink(mona, child.id);
      const visitorToken = await startVisit(token);

      await mona.suspend();

      await expectStopped(token, visitorToken);
    });

    it('does not count link access as the role of the creator', async () => {
      const { token } = await createLink(mona, child.id);
      const visitorToken = await startVisit(token);

      await ali.setLinkAccess(folder.id, 'editor').expect(200);
      await ali.removeGrant(folder.id, mona.externalId).expect(200);

      await expectStopped(token, visitorToken);
    });

    it('stops in trash and works again after restore', async () => {
      const { token } = await createLink(ali, child.id);
      const visitorToken = await startVisit(token);

      await ali.trash(folder.id).expect(200);
      await expectStopped(token, visitorToken);

      await ali.restore(folder.id).expect(200);
      await open(token).expect(200);
      await read(visitorToken, child.id).expect(200);
    });

    it('hides an item inside that is in trash', async () => {
      const { token } = await createLink(ali, folder.id);
      const visitorToken = await startVisit(token);

      await ali.trash(child.id).expect(200);

      await read(visitorToken, child.id).expect(404);
      const page = await read(visitorToken, `${folder.id}/children`);
      expect(page.body).toMatchObject({ items: [] });
    });

    it('hides an item that moved out of the shared folder', async () => {
      const { token } = await createLink(ali, folder.id);
      const visitorToken = await startVisit(token);

      await ali.move([child.id], null).expect(200);

      await read(visitorToken, child.id).expect(404);
    });

    it('stops at the expiry date, also for current visitors', async () => {
      const { token, id } = await createLink(ali, child.id, {
        expiresAt: new Date(Date.now() + HOUR_IN_MILLISECONDS),
      });
      const visitorToken = await startVisit(token);

      await app
        .get(DataSource)
        .query(`UPDATE "shareLinks" SET "expiresAt" = now() WHERE "id" = $1`, [
          id,
        ]);

      await expectStopped(token, visitorToken);
    });
  });

  describe('managing', () => {
    it.each([
      { password: 'changed' },
      { password: null },
      { expiresAt: new Date(Date.now() + HOUR_IN_MILLISECONDS) },
      { expiresAt: null },
    ])('makes visitors open the link again after %j', async (change) => {
      const { token, id } = await createLink(ali, child.id);
      const visitorToken = await startVisit(token);

      await ali.patch(`/share-links/${id}`, change).expect(200);

      await read(visitorToken, child.id).expect(401);
      await open(token, change.password ?? undefined).expect(200);
    });

    it('refuses to change a link while the item is in trash', async () => {
      const { id } = await createLink(ali, child.id);
      await ali.trash(folder.id).expect(200);

      await ali.patch(`/share-links/${id}`, { password: null }).expect(409);
      await ali.deletePath(`/share-links/${id}`).expect(409);
    });

    it('keeps visits and other settings when only downloads change', async () => {
      const { token, id } = await createLink(ali, child.id, {
        password: 'open sesame',
      });
      const visitorToken = await startVisit(token, 'open sesame');

      const response = await ali
        .patch(`/share-links/${id}`, { allowDownload: false })
        .expect(200);

      expect(response.body).toMatchObject({
        token,
        hasPassword: true,
        allowDownload: false,
      });
      await read(visitorToken, child.id).expect(200);
    });

    it('lets another editor delete the link', async () => {
      const { token, id } = await createLink(ali, child.id);

      await mona.deletePath(`/share-links/${id}`).expect(204);

      await open(token).expect(404);
      await mona.deletePath(`/share-links/${id}`).expect(404);
    });

    it.each(['viewer', 'person who only has the link'])(
      'refuses a %s',
      async (kind) => {
        const { id } = await createLink(ali, child.id);
        await ali.setLinkAccess(folder.id, 'editor').expect(200);
        await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
        const client = kind === 'viewer' ? mona : await createFilesClient(app);
        const body = { allowDownload: true };

        await client.get(`/nodes/${child.id}/share-links`).expect(403);
        await client.post(`/nodes/${child.id}/share-links`, body).expect(403);
        await client.patch(`/share-links/${id}`, body).expect(404);
        await client.deletePath(`/share-links/${id}`).expect(404);
      },
    );

    it.each([
      { allowDownload: null },
      { password: 'abc' },
      { password: '' },
      { expiresAt: '2020-01-01T00:00:00Z' },
      { expiresAt: 'tomorrow' },
    ])('rejects %j', async (change) => {
      const { id } = await createLink(ali, child.id);

      await ali.patch(`/share-links/${id}`, change).expect(400);
      await ali
        .post(`/nodes/${child.id}/share-links`, {
          allowDownload: true,
          ...change,
        })
        .expect(400);
    });

    it('lists links in pages, with the same number of queries', async () => {
      const first = await createLink(ali, child.id);
      const path = `/nodes/${child.id}/share-links`;
      const queriesForOne = await countQueries(() => ali.get(path).expect(200));
      const second = await createLink(mona, child.id);
      const third = await createLink(ali, child.id);
      const queriesForThree = await countQueries(() =>
        ali.get(path).expect(200),
      );

      const response = await ali.get(`${path}?limit=2`).expect(200);
      const page = response.body as ShareLinkPageResponseDto;
      const nextResponse = await ali
        .get(`${path}?limit=2&cursor=${page.nextCursor ?? ''}`)
        .expect(200);
      const nextPage = nextResponse.body as ShareLinkPageResponseDto;

      expect(page.items.map(({ id }) => id)).toEqual([third.id, second.id]);
      expect(nextPage.items.map(({ id }) => id)).toEqual([first.id]);
      expect(nextPage.nextCursor).toBeNull();
      expect(queriesForThree).toBe(queriesForOne);
    });
  });
});
