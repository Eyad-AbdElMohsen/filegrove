import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { countQueries } from '../utilities/count-queries.utility.js';
import { createFolderChain } from '../utilities/create-folder-chain.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { getStoredUserId } from '../utilities/get-stored-user-id.utility.js';

const MAX_FOLDER_DEPTH = 31;

describe('Move', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let client: FilesClient;

  beforeAll(async () => {
    app = await createTestApplication();
    dataSource = app.get(DataSource);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    client = await createFilesClient(app);
  });

  async function findDepth(nodeId: string): Promise<number | undefined> {
    const [row] = await dataSource.query<{ depth: number }[]>(
      `SELECT "depth" FROM "nodes" WHERE "id" = $1`,
      [nodeId],
    );

    return row?.depth;
  }

  it('moves many folders and updates the depth below them', async () => {
    const target = await client.createFolder('Target');
    const first = await client.createFolder('First');
    const inside = await client.createFolder('Inside', first.id);
    const second = await client.createFolder('Second');

    const response = await client
      .move([second.id, first.id], target.id)
      .expect(200);

    expect(response.body).toMatchObject({
      items: [
        { id: second.id, parentId: target.id },
        { id: first.id, parentId: target.id },
      ],
    });
    expect(await findDepth(inside.id)).toBe(3);

    await client.move([first.id], null).expect(200);
    expect(await findDepth(inside.id)).toBe(2);
  });

  it('records one event for the whole move', async () => {
    const target = await client.createFolder('Target');
    const first = await client.createFolder('First');
    const second = await client.createFolder('Second');

    await client.move([first.id, second.id], target.id).expect(200);

    const events = await dataSource.query<object[]>(
      `SELECT "nodeIds", "metadata" FROM "auditEvents"
       WHERE "action" = 'nodesMoved' AND "actorId" = $1`,
      [await getStoredUserId(app, client.userId)],
    );
    expect(events).toEqual([
      {
        nodeIds: [first.id, second.id],
        metadata: { destinationId: target.id },
      },
    ]);
  });

  it('runs the same number of queries for one folder and for many', async () => {
    const target = await client.createFolder('Target');
    const [first = '', ...others] = await Promise.all(
      Array.from({ length: 11 }, async (_item, index) => {
        const folder = await client.createFolder(`Work ${index.toString()}`);

        return folder.id;
      }),
    );

    const forOne = await countQueries(() => client.move([first], target.id));
    const forMany = await countQueries(() => client.move(others, target.id));

    expect(forOne).toBeGreaterThan(0);
    expect(forMany).toBe(forOne);
    expect(await client.listNames(target.id)).toHaveLength(11);
  });

  it('accepts ids in uppercase', async () => {
    const target = await client.createFolder('Target');
    const folder = await client.createFolder('Work');

    await client
      .move([folder.id.toUpperCase()], target.id.toUpperCase())
      .expect(200);

    expect(await client.listNames(target.id)).toEqual(['Work']);
  });

  it('numbers names that collide in the target and in the request', async () => {
    const target = await client.createFolder('Target');
    await client.createFolder('Work', target.id);
    const left = await client.createFolder('Left');
    const right = await client.createFolder('Right');
    const fromLeft = await client.createFolder('Work', left.id);
    const fromRight = await client.createFolder('Work', right.id);

    await client.move([fromLeft.id, fromRight.id], target.id).expect(200);

    expect(await client.listNames(target.id)).toEqual([
      'Work',
      'Work (1)',
      'Work (2)',
    ]);
  });

  it('keeps the name when the folder is already there', async () => {
    const folder = await client.createFolder('Work');

    const response = await client.move([folder.id], null).expect(200);

    expect(response.body).toMatchObject({ items: [{ name: 'Work' }] });
  });

  it('refuses to move a folder into itself or below itself', async () => {
    const parent = await client.createFolder('Parent');
    const child = await client.createFolder('Child', parent.id);

    const responses = await Promise.all([
      client.move([parent.id], parent.id),
      client.move([parent.id], child.id),
    ]);

    for (const { status, body } of responses) {
      expect(status).toBe(409);
      expect(body).toMatchObject({ error: { code: 'MOVE_INTO_ITSELF' } });
    }
  });

  it('moves nothing when one item is missing', async () => {
    const target = await client.createFolder('Target');
    const folder = await client.createFolder('Work');

    await client.move([folder.id, randomUUID()], target.id).expect(404);

    expect(await client.listNames(target.id)).toEqual([]);
  });

  it('allows the deepest level and refuses one more', async () => {
    const chain = await createFolderChain(client, MAX_FOLDER_DEPTH - 1);
    const parent = await client.createFolder('Parent');
    await client.createFolder('Child', parent.id);
    const single = await client.createFolder('Single');

    const tooDeep = await client.move([parent.id], chain.deepestId);
    const fits = await client.move([single.id], chain.deepestId);
    const createdTooDeep = await client.post('/folders', {
      name: 'More',
      parentId: single.id,
    });

    expect(tooDeep.status).toBe(409);
    expect(tooDeep.body).toMatchObject({ error: { code: 'TOO_DEEP' } });
    expect(await client.listNames(null)).toContain('Parent');
    expect(fits.status).toBe(200);
    expect(createdTooDeep.status).toBe(409);
  });

  it('lets a file sit one level below the deepest folder', async () => {
    const chain = await createFolderChain(client, MAX_FOLDER_DEPTH - 1);
    const folder = await client.createFolder('Work');
    const [file] = await dataSource.query<[{ id: string }]>(
      `INSERT INTO "nodes"
         ("treeOwnerId", "ownerId", "parentId", "containerId", "type", "name", "depth", "fileId", "mimeType", "sizeBytes")
       VALUES ($1, $1, $2, $2, 'file', 'a.txt', 2, gen_random_uuid(), 'text/plain', 1)
       RETURNING "id"`,
      [await getStoredUserId(app, client.userId), folder.id],
    );

    await client.move([folder.id], chain.deepestId).expect(200);

    expect(await findDepth(folder.id)).toBe(MAX_FOLDER_DEPTH);
    expect(await findDepth(file.id)).toBe(MAX_FOLDER_DEPTH + 1);
  });

  it('never forms a cycle when two folders move into each other', async () => {
    const pairs = await Promise.all(
      Array.from({ length: 10 }, async (_item, index) => [
        await client.createFolder(`Left ${index.toString()}`),
        await client.createFolder(`Right ${index.toString()}`),
      ]),
    );

    const statuses = await Promise.all(
      pairs.map(async ([left, right]) => {
        const responses = await Promise.all([
          client.move([left?.id ?? ''], right?.id ?? ''),
          client.move([right?.id ?? ''], left?.id ?? ''),
        ]);

        return responses.map(({ status }) => status).sort();
      }),
    );

    expect(statuses).toEqual(pairs.map(() => [200, 409]));
  });

  it.each([
    ['no ids', { nodeIds: [], destinationId: null }],
    ['a bad id', { nodeIds: ['x'], destinationId: null }],
    ['no destination', { nodeIds: [randomUUID()] }],
    [
      'too many ids',
      {
        nodeIds: Array.from({ length: 1001 }, () => randomUUID()),
        destinationId: null,
      },
    ],
  ])('rejects %s', async (_case, body) => {
    await client.post('/nodes/move', body).expect(400);
  });
});
