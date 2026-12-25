import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { Test } from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AuditAction } from '../../src/modules/files/audit/enums/audit-action.enum.js';
import type { AuditEventPageResponseDto } from '../../src/modules/files/audit/dtos/audit-event-page-response.dto.js';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

describe('Audit events', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await app.close();
  });

  function list(query: object): Test {
    return request(app.getHttpServer())
      .get('/v1/audit-events')
      .query(query)
      .set('X-API-Key', TEST_API_KEY);
  }

  it('lists the history of one item in pages, newest first', async () => {
    const mona = await createFilesClient(app);
    const folder = await mona.createFolder('Before');
    await mona.patch(`/nodes/${folder.id}`, { name: 'After' }).expect(200);
    await mona.trash(folder.id).expect(200);
    await mona.createFolder('Other');

    const first = await list({ nodeId: folder.id, limit: 2 }).expect(200);
    const firstPage = first.body as AuditEventPageResponseDto;
    const second = await list({
      nodeId: folder.id,
      limit: 2,
      cursor: firstPage.nextCursor,
    }).expect(200);
    const secondPage = second.body as AuditEventPageResponseDto;

    const events = [...firstPage.items, ...secondPage.items];
    expect(events.map(({ action }) => action)).toEqual([
      'nodesTrashed',
      'nodeRenamed',
      'folderCreated',
    ]);
    expect(events[1]).toMatchObject({
      actorId: mona.userId,
      nodeIds: [folder.id],
    });
    expect(secondPage.nextCursor).toBeNull();
  });

  it('names users by their id in the app', async () => {
    const [mona, ali] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
    const folder = await mona.createFolder('Folder');
    const { id } = await mona.offer(folder.id, ali);
    await ali.answer(id, 'accept').expect(200);
    await ali.transferTo(mona).expect(204);

    const response = await list({ limit: 100 }).expect(200);

    const { items } = response.body as AuditEventPageResponseDto;
    const findMetadata = (action: AuditAction): object | undefined =>
      items.find(
        ({ action: name, actorId, metadata }) =>
          name === action &&
          [actorId, metadata.fromUserId].some(
            (userId) => userId === mona.userId || userId === ali.userId,
          ),
      )?.metadata;
    expect(findMetadata(AuditAction.OwnershipOffered)).toEqual({
      toUserId: ali.userId,
    });
    expect(findMetadata(AuditAction.OwnershipAccepted)).toEqual({
      fromUserId: mona.userId,
    });
    expect(findMetadata(AuditAction.DriveTransferred)).toMatchObject({
      fromUserId: ali.userId,
      toUserId: mona.userId,
    });
  });

  it('keeps the history of a deleted item', async () => {
    const mona = await createFilesClient(app);
    const folder = await mona.createFolder('Folder');
    await mona.trash(folder.id).expect(200);
    await mona.post('/nodes/delete', { nodeIds: [folder.id] }).expect(204);

    const response = await list({ nodeId: folder.id, limit: 1 }).expect(200);

    expect((response.body as AuditEventPageResponseDto).items).toMatchObject([
      { action: 'nodesDeleted', nodeIds: [folder.id] },
    ]);
  });

  it('skips and repeats nothing when events have the same time', async () => {
    const nodeId = randomUUID();
    const events = await app.get(DataSource).query<{ id: string }[]>(
      `INSERT INTO "auditEvents" ("action", "nodeIds", "createdAt")
       SELECT 'nodesMoved', ARRAY[$1::uuid], now()
       FROM generate_series(1, 5)
       RETURNING "id"`,
      [nodeId],
    );

    const ids: string[] = [];
    let cursor: string | null | undefined;
    do {
      // Every page needs the cursor of the one before.
      // eslint-disable-next-line no-await-in-loop
      const response = await list({
        nodeId,
        limit: 2,
        ...(cursor && { cursor }),
      }).expect(200);
      const page = response.body as AuditEventPageResponseDto;
      ids.push(...page.items.map(({ id }) => id));
      cursor = page.nextCursor;
    } while (cursor);

    expect(ids).toEqual(
      events
        .map(({ id }) => id)
        .sort()
        .reverse(),
    );
  });

  it('lists the events of every user without a filter', async () => {
    const [mona, ali] = await Promise.all([
      createFilesClient(app),
      createFilesClient(app),
    ]);
    const folders = [await mona.createFolder('A'), await ali.createFolder('B')];

    const response = await list({ limit: 100 }).expect(200);

    const nodeIds = (response.body as AuditEventPageResponseDto).items.flatMap(
      (event) => event.nodeIds,
    );
    expect(nodeIds).toEqual(
      expect.arrayContaining(folders.map(({ id }) => id)),
    );
  });

  it('is only for the host app', async () => {
    const mona = await createFilesClient(app);

    await mona.get('/audit-events').expect(401);
  });

  it('refuses a broken cursor', async () => {
    await list({ cursor: 'broken' }).expect(400);
  });
});
