import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import type { NodeViewListResponseDto } from '../../src/modules/files/nodes/dtos/node-view-list-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** A host app keeps ids of items, and asks for all of them at once. */
describe('Looking up items by id', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let inside: NodeResponseDto;
  let hidden: NodeResponseDto;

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
    inside = await ali.createFolder('Inside', folder.id);
    hidden = await ali.createFolder('Hidden');
    await ali.setGrant(folder.id, mona.userId, 'viewer').expect(200);
  });

  async function lookUp(
    client: FilesClient,
    nodeIds: string[],
  ): Promise<NodeViewListResponseDto['items']> {
    const response = await client
      .post('/nodes/lookup', { nodeIds })
      .expect(200);

    return (response.body as NodeViewListResponseDto).items;
  }

  it('keeps the order and leaves out what the user may not see', async () => {
    const items = await lookUp(mona, [
      inside.id,
      hidden.id,
      randomUUID(),
      folder.id,
    ]);

    expect(items).toMatchObject([
      { id: inside.id, role: 'viewer', ownerId: ali.userId },
      { id: folder.id, role: 'viewer', parentId: null },
    ]);
  });

  it('shows items in trash only to their owner', async () => {
    await ali.trash(folder.id).expect(200);

    expect(await lookUp(ali, [folder.id])).toMatchObject([{ isInTrash: true }]);
    expect(await lookUp(mona, [folder.id])).toEqual([]);
  });

  it('includes items that are open to anyone with the link', async () => {
    await ali.setLinkAccess(hidden.id, 'viewer').expect(200);

    expect(await lookUp(mona, [hidden.id])).toHaveLength(1);
  });

  it('refuses an empty list, a repeated id and more than 100', async () => {
    const lists = [
      [],
      [folder.id, folder.id],
      Array.from({ length: 101 }, () => randomUUID()),
    ];

    const responses = await Promise.all(
      lists.map((nodeIds) => mona.post('/nodes/lookup', { nodeIds })),
    );

    expect(responses.map(({ status }) => status)).toEqual([400, 400, 400]);
  });
});
