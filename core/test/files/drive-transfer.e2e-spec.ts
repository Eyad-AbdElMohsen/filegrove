import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** The host app gives everything of Ali to Mona. Omar shares with Ali. */
describe('Drive transfer', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let omar: FilesClient;
  let folder: NodeResponseDto;
  let file: NodeResponseDto;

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
    file = await ali.uploadFile('report.pdf', 10, folder.id);
  });

  async function getNode(
    client: FilesClient,
    nodeId: string,
  ): Promise<NodeResponseDto> {
    const response = await client.get(`/nodes/${nodeId}`).expect(200);

    return response.body as NodeResponseDto;
  }

  async function getUsedBytes(client: FilesClient): Promise<number> {
    const response = await client.get('/storage/usage').expect(200);

    return (response.body as { usedBytes: number }).usedBytes;
  }

  it('gives everything to the new owner, trash included', async () => {
    await mona.createFolder('Folder');
    const trashed = await ali.createFolder('Trashed');
    await ali.trash(trashed.id).expect(200);
    await ali.suspend();

    await ali.transferTo(mona).expect(204);

    const monaId = (await mona.createFolder('Any')).ownerId;
    expect(await mona.listNames(null)).toEqual(['Any', 'Folder', 'Folder (1)']);
    expect(await mona.listTrash()).toEqual(['Trashed']);
    expect(await getNode(mona, file.id)).toMatchObject({
      ownerId: monaId,
      parentId: folder.id,
    });
    expect(await getUsedBytes(mona)).toBe(10);
    expect(await getUsedBytes(omar)).toBe(0);
  });

  it('leaves the old owner without access', async () => {
    await ali.transferTo(mona).expect(204);

    await ali.get(`/nodes/${folder.id}`).expect(404);
    expect(await getUsedBytes(ali)).toBe(0);
  });

  it('leaves items in the folders of others, and others in the drive', async () => {
    const omarsFolder = await omar.createFolder('Omar');
    await omar.setGrant(omarsFolder.id, ali.externalId, 'editor').expect(200);
    const inside = await ali.createFolder('Inside', omarsFolder.id);
    await ali.setGrant(folder.id, omar.externalId, 'editor').expect(200);
    const omarsFile = await omar.uploadFile('omar.pdf', 3, folder.id);

    await ali.transferTo(mona).expect(204);

    expect(await omar.listNames(omarsFolder.id)).toEqual(['Inside']);
    await mona.trash(inside.id).expect(200);
    expect(await getNode(mona, omarsFile.id)).toMatchObject({
      ownerId: omarsFile.ownerId,
      parentId: folder.id,
    });
    expect(await getUsedBytes(omar)).toBe(3);
  });

  it('takes items of others at the drive root along', async () => {
    await ali.setGrant(folder.id, omar.externalId, 'editor').expect(200);
    const omarsFile = await omar.uploadFile('omar.pdf', 3, folder.id);
    await ali.move([omarsFile.id], null).expect(200);

    await ali.transferTo(mona).expect(204);

    expect(await mona.listNames(null)).toEqual(['Folder', 'omar.pdf']);
    expect(await omar.listNames(null)).toEqual([]);
    expect(await getUsedBytes(omar)).toBe(3);
  });

  it('removes an old grant of the previous owner', async () => {
    const { id } = await omar.offer(
      (await omar.createFolder('Offered')).id,
      ali,
    );
    const accepted = await ali.answer(id, 'accept').expect(200);

    await ali.transferTo(mona).expect(204);

    await ali
      .get(`/nodes/${(accepted.body as NodeResponseDto).id}`)
      .expect(404);
  });

  it('changes nothing when the new owner has no space', async () => {
    await mona.setStorageLimit(9);

    const response = await ali.transferTo(mona).expect(409);

    expect(response.body).toMatchObject({
      error: { code: 'QUOTA_EXCEEDED' },
    });
    expect(await ali.listNames(null)).toEqual(['Folder']);
  });

  it('needs another, active user and the API key', async () => {
    await ali.transferTo(ali).expect(409);
    await mona.suspend();
    await ali.transferTo(mona).expect(409);
    await ali
      .post(`/users/${ali.externalId}/transfer`, {
        toExternalId: omar.externalId,
      })
      .expect(401);
  });
});
