import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeDetailsResponseDto } from '../../src/modules/files/nodes/dtos/node-details-response.dto.js';
import type { NodePageResponseDto } from '../../src/modules/files/nodes/dtos/node-page-response.dto.js';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';
import { countQueries } from '../utilities/count-queries.utility.js';

/** Ali owns two folders. Inside the first one is a folder, and in it a file. */
describe('What a user sees about an item', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let child: NodeResponseDto;
  let file: NodeResponseDto;
  let other: NodeResponseDto;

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
    other = await ali.createFolder('Other');
    child = await ali.createFolder('Child', folder.id);
    file = await ali.uploadFile('report.pdf', 10, child.id);
  });

  async function open(
    client: FilesClient,
    nodeId: string,
  ): Promise<NodeDetailsResponseDto> {
    const response = await client.get(`/nodes/${nodeId}`).expect(200);

    return response.body as NodeDetailsResponseDto;
  }

  it('describes an own item', async () => {
    await ali.star(file.id).expect(204);

    expect(await open(ali, file.id)).toMatchObject({
      ownerName: 'Mona',
      role: 'owner',
      ownRole: 'owner',
      isStarred: true,
      isInOwnDrive: true,
      canMove: true,
      isInTrash: false,
    });
  });

  it('keeps stars private', async () => {
    await ali.setGrant(file.id, mona.externalId, 'viewer').expect(200);
    await ali.star(file.id).expect(204);

    expect(await open(mona, file.id)).toMatchObject({
      role: 'viewer',
      ownRole: 'viewer',
      isStarred: false,
      isInOwnDrive: false,
      canMove: false,
    });
  });

  it('tells a role of its own from link access', async () => {
    await ali.setLinkAccess(folder.id, 'editor').expect(200);
    expect(await open(mona, file.id)).toMatchObject({
      role: 'editor',
      ownRole: null,
    });

    await ali.setGrant(file.id, mona.externalId, 'viewer').expect(200);
    expect(await open(mona, file.id)).toMatchObject({
      role: 'editor',
      ownRole: 'viewer',
    });
  });

  it('sees trash above the item', async () => {
    await ali.trash(folder.id).expect(200);

    expect(await open(ali, file.id)).toMatchObject({
      trashedAt: null,
      isInTrash: true,
      canMove: false,
    });
  });

  describe('canMove', () => {
    /** Moves the item to where it may go, if it may leave its folder. */
    async function expectMoveToMatch(
      client: FilesClient,
      nodeId: string,
      canMove: boolean,
    ): Promise<void> {
      expect((await open(client, nodeId)).canMove).toBe(canMove);
      await client.move([nodeId], other.id).expect(canMove ? 200 : 403);
    }

    beforeEach(async () => {
      await ali.setGrant(other.id, mona.externalId, 'editor').expect(200);
    });

    it('is true for an editor of the folder above', async () => {
      await ali.setGrant(child.id, mona.externalId, 'editor').expect(200);

      await expectMoveToMatch(mona, file.id, true);
    });

    it('is true when the folder above is open to editors by link', async () => {
      await ali.setLinkAccess(child.id, 'editor').expect(200);

      await expectMoveToMatch(mona, file.id, true);
    });

    it('is false for an editor of the item alone', async () => {
      await ali.setGrant(file.id, mona.externalId, 'editor').expect(200);

      await expectMoveToMatch(mona, file.id, false);
    });

    it('is false for an item at the root of the drive of someone else', async () => {
      await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);

      await expectMoveToMatch(mona, folder.id, false);
    });

    it('is true for an own item in the folder of someone else', async () => {
      await ali.setGrant(child.id, mona.externalId, 'editor').expect(200);
      const own = await mona.createFolder('Of Mona', child.id);
      await ali.removeGrant(child.id, mona.externalId).expect(200);

      await expectMoveToMatch(mona, own.id, true);
    });
  });

  describe('ancestors', () => {
    it('lead from the drive root to the item', async () => {
      expect((await open(ali, file.id)).ancestors).toEqual([
        { id: folder.id, name: 'Folder' },
        { id: child.id, name: 'Child' },
      ]);
      expect((await open(ali, folder.id)).ancestors).toEqual([]);
    });

    it('start at the first folder the user has a role on', async () => {
      await ali.setLinkAccess(folder.id, 'viewer').expect(200);
      expect((await open(mona, file.id)).ancestors).toEqual([]);

      await ali.setGrant(child.id, mona.externalId, 'viewer').expect(200);
      expect((await open(mona, file.id)).ancestors).toEqual([
        { id: child.id, name: 'Child' },
      ]);
    });
  });

  it('is the same in a list, with the same number of queries', async () => {
    const countListQueries = (itemCount: number): Promise<number> =>
      countQueries(async () => {
        const response = await ali
          .get(`/nodes/${folder.id}/children`)
          .expect(200);
        const { items } = response.body as NodePageResponseDto;
        expect(items).toHaveLength(itemCount);
        expect(items[0]).toMatchObject({ role: 'owner', canMove: true });
      });
    const forOne = await countListQueries(1);
    await Promise.all(
      Array.from({ length: 10 }, () => ali.createFolder('More', folder.id)),
    );

    expect(await countListQueries(11)).toBe(forOne);
  });
});
