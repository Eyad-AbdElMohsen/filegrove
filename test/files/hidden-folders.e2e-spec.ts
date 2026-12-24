import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/**
 * Mona is an editor of a folder inside a folder of Ali that she has no role on.
 * Its link access is on, so knowing its id would be enough to open it.
 */
describe('Folders a user may not know', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let omar: FilesClient;
  let hidden: NodeResponseDto;
  let shared: NodeResponseDto;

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
    hidden = await ali.createFolder('Hidden');
    shared = await ali.createFolder('Shared', hidden.id);
    await ali.setLinkAccess(hidden.id, 'viewer').expect(200);
    await ali.setGrant(hidden.id, omar.externalId, 'viewer').expect(200);
    await ali.setGrant(shared.id, mona.externalId, 'editor').expect(200);
  });

  it('are missing from every answer about sharing', async () => {
    const answers = [
      await mona.get(`/nodes/${shared.id}/grants`).expect(200),
      await mona.get(`/nodes/${shared.id}/link-access`).expect(200),
      await mona.setLinkAccess(shared.id, null).expect(200),
      await mona.removeGrant(shared.id, omar.externalId).expect(409),
      await mona.setGrant(shared.id, omar.externalId, 'editor').expect(200),
      await mona.removeGrant(shared.id, omar.externalId).expect(200),
    ];

    for (const { text } of answers) {
      expect(text).not.toContain(hidden.id);
    }
  });

  it('are shown to people who have a role there', async () => {
    const response = await ali
      .get(`/nodes/${shared.id}/link-access`)
      .expect(200);

    expect(response.body).toEqual({
      role: null,
      effectiveRole: 'viewer',
      sourceNodeId: hidden.id,
    });
  });

  it('are missing after an owner trashes and restores an item there', async () => {
    const file = await mona.createFolder('Of Mona', shared.id);
    await ali.move([file.id], hidden.id).expect(200);

    const trashed = await mona.trash(file.id).expect(200);
    const restored = await mona
      .post('/nodes/restore', { nodeIds: [file.id] })
      .expect(200);

    expect(trashed.text).not.toContain(hidden.id);
    expect(restored.text).not.toContain(hidden.id);
  });

  it('are missing after grouping items', async () => {
    await ali.setLinkAccess(hidden.id, 'editor').expect(200);

    const response = await mona
      .post('/nodes/group', { name: 'Group', nodeIds: [shared.id] })
      .expect(201);

    expect(response.body).toMatchObject({ name: 'Group', parentId: null });
  });
});
