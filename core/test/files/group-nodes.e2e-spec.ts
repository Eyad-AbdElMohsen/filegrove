import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

/** Ali owns the drive. Mona gets roles on parts of it. */
describe('Group', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;
  let child: NodeResponseDto;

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
    child = await ali.createFolder('Child', folder.id);
  });

  async function share(
    nodeId: string,
    client: FilesClient,
    role: string,
  ): Promise<void> {
    await ali.setGrant(nodeId, client.externalId, role).expect(200);
  }

  it('puts items into a new folder in the same place', async () => {
    const other = await ali.createFolder('Other', folder.id);

    const response = await ali.group('Child', [child.id, other.id]).expect(201);
    const group = response.body as NodeResponseDto;

    expect(group).toMatchObject({ name: 'Child (1)', parentId: folder.id });
    expect(await ali.listNames(folder.id)).toEqual(['Child (1)']);
    expect(await ali.listNames(group.id)).toEqual(['Child', 'Other']);
  });

  it('needs the editor role on every item', async () => {
    const other = await ali.createFolder('Other', folder.id);
    await share(folder.id, mona, 'editor');
    await share(other.id, mona, 'viewer');

    await mona.group('Group', [child.id, other.id]).expect(403);

    expect(await ali.listNames(folder.id)).toEqual(['Child', 'Other']);
  });

  it('lets only the drive owner group items at the root', async () => {
    await share(folder.id, mona, 'editor');

    await mona.group('Group', [folder.id]).expect(403);

    expect(await mona.listNames(null)).toEqual([]);
    await ali.group('Group', [folder.id]).expect(201);
  });

  it('rejects items from different folders', async () => {
    const response = await ali
      .group('Group', [folder.id, child.id])
      .expect(409);

    expect(response.body).toMatchObject({
      error: { code: 'DIFFERENT_FOLDERS' },
    });
  });
});
