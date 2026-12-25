import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { changeWhileWaiting } from '../utilities/change-while-waiting.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { getStoredUserId } from '../utilities/get-stored-user-id.utility.js';

/** Ali owns the drive. Mona and Omar own items inside it. */
describe('Remove', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let omar: FilesClient;
  let folder: NodeResponseDto;
  let monasFolder: NodeResponseDto;
  let omarsFolder: NodeResponseDto;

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
    await ali.setGrant(folder.id, mona.userId, 'editor').expect(200);
    await ali.setGrant(folder.id, omar.userId, 'editor').expect(200);
    monasFolder = await mona.createFolder('Mona', folder.id);
    omarsFolder = await omar.createFolder('Omar', monasFolder.id);
  });

  it('moves the item and everything inside it to its owner', async () => {
    await ali.remove(monasFolder.id).expect(204);

    expect(await mona.listNames(null)).toEqual(['Mona']);
    expect(await mona.listNames(monasFolder.id)).toEqual(['Omar']);
    expect(await ali.listNames(folder.id)).toEqual([]);
    await ali.get(`/nodes/${monasFolder.id}`).expect(404);
    await omar.get(`/nodes/${monasFolder.id}`).expect(404);

    const omarsItem = await omar.get(`/nodes/${omarsFolder.id}`).expect(200);
    expect(omarsItem.body).toMatchObject({ ownerId: omar.userId });
    await mona.rename(omarsFolder.id, 'In my drive').expect(200);
  });

  it('keeps direct grants', async () => {
    await ali.setGrant(monasFolder.id, omar.userId, 'viewer').expect(200);

    await ali.remove(monasFolder.id).expect(204);

    expect(await omar.listNames(monasFolder.id)).toEqual(['Omar']);
  });

  it('sends items of different owners back in one request', async () => {
    await ali.remove(monasFolder.id, omarsFolder.id).expect(204);

    expect(await mona.listNames(null)).toEqual(['Mona']);
    expect(await mona.listNames(monasFolder.id)).toEqual([]);
    expect(await omar.listNames(null)).toEqual(['Omar']);
  });

  it('is only for the drive owner', async () => {
    await omar.remove(monasFolder.id).expect(403);
    await mona.remove(omarsFolder.id).expect(403);
  });

  it('refuses own items', async () => {
    const response = await ali.remove(folder.id).expect(409);

    expect(response.body).toMatchObject({ error: { code: 'OWN_ITEM' } });
  });

  it('previews how many items and people are affected', async () => {
    await ali.setGrant(monasFolder.id, omar.userId, 'viewer').expect(200);

    const response = await ali
      .post('/nodes/remove/preview', { nodeIds: [monasFolder.id] })
      .expect(200);

    // Omar has a direct grant, so only Ali loses access.
    expect(response.body).toEqual({ itemCount: 2, affectedUserCount: 1 });
    expect(await ali.listNames(folder.id)).toEqual(['Mona']);
  });

  it('refuses a write when the item changed drive while it waited', async () => {
    const monasId = await getStoredUserId(app, mona.userId);

    const response = await changeWhileWaiting(
      app.get(DataSource),
      await getStoredUserId(app, ali.userId),
      () => mona.rename(monasFolder.id, 'New'),
      (queryRunner) =>
        queryRunner.query(
          `UPDATE "nodes"
           SET "treeOwnerId" = $2, "parentId" = NULL, "containerId" = $2
           WHERE "id" = $1`,
          [monasFolder.id, monasId],
        ),
    );

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: 'CHANGED_MEANWHILE' },
    });
    expect(await mona.listNames(null)).toEqual(['Mona']);
  });

  it('survives removals in both directions at the same time', async () => {
    const other = await mona.createFolder('Other');
    await mona.setGrant(other.id, ali.userId, 'editor').expect(200);
    const pairs = await Promise.all(
      Array.from({ length: 10 }, async (_item, index) => ({
        monas: await mona.createFolder(`M${index.toString()}`, folder.id),
        alis: await ali.createFolder(`A${index.toString()}`, other.id),
      })),
    );

    const responses = await Promise.all(
      pairs.flatMap(({ monas, alis }) => [
        ali.remove(monas.id),
        mona.remove(alis.id),
      ]),
    );

    expect(new Set(responses.map(({ status }) => status))).toEqual(
      new Set([204]),
    );
    expect(await mona.listNames(null)).toHaveLength(11);
    expect(await ali.listNames(null)).toHaveLength(11);
  });
});
