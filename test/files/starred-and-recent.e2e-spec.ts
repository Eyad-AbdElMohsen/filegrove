import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { NodeResponseDto } from '../../src/modules/files/nodes/dtos/node-response.dto.js';
import { sendPart } from '../utilities/send-part.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

describe('Starred and recent sections', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;
  let folder: NodeResponseDto;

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
    await ali.setGrant(folder.id, mona.externalId, 'editor').expect(200);
  });

  describe('starred', () => {
    it('lists what the user starred, newest first, and nobody else', async () => {
      const other = await ali.createFolder('Other');
      await ali.star(other.id).expect(204);
      await ali.star(folder.id).expect(204);
      await ali.star(other.id).expect(204);

      expect(await ali.listSection('starred')).toEqual(['Folder', 'Other']);
      expect(await mona.listSection('starred')).toEqual([]);

      await ali.deletePath(`/nodes/${folder.id}/star`).expect(204);
      await ali.deletePath(`/nodes/${folder.id}/star`).expect(204);
      expect(await ali.listSection('starred')).toEqual(['Other']);
    });

    it('hides starred items while they are in trash or not shared', async () => {
      const inside = await ali.createFolder('Inside', folder.id);
      await mona.star(inside.id).expect(204);

      await ali.trash(folder.id).expect(200);
      expect(await mona.listSection('starred')).toEqual([]);

      await ali.restore(folder.id).expect(200);
      expect(await mona.listSection('starred')).toEqual(['Inside']);

      await ali.removeGrant(folder.id, mona.externalId).expect(200);
      expect(await mona.listSection('starred')).toEqual([]);

      await mona.deletePath(`/nodes/${inside.id}/star`).expect(204);
      await ali.setGrant(folder.id, mona.externalId, 'viewer').expect(200);
      expect(await mona.listSection('starred')).toEqual([]);
    });

    it('needs a role of the user on the item', async () => {
      const secret = await ali.createFolder('Secret');
      await mona.star(secret.id).expect(404);

      await ali.setLinkAccess(secret.id, 'viewer').expect(200);
      await mona.star(secret.id).expect(403);
    });
  });

  describe('recent', () => {
    it('lists files the user uploaded or changed, newest first', async () => {
      const first = await ali.uploadFile('first.txt', 1, folder.id);
      await ali.uploadFile('second.txt', 1);
      expect(await ali.listSection('recent')).toEqual([
        'second.txt',
        'first.txt',
      ]);

      const { id, parts } = await ali.startReplacement(first, 2);
      await sendPart(parts[0]?.url ?? '', 2);
      await ali.completeUpload(id).expect(200);

      expect(await ali.listSection('recent')).toEqual([
        'first.txt',
        'second.txt',
      ]);
      expect(await mona.listSection('recent')).toEqual([]);
    });

    it('lists a changed file of another owner until access ends', async () => {
      const file = await ali.uploadFile('file.txt', 1, folder.id);
      const { id, parts } = await mona.startReplacement(file, 2);
      await sendPart(parts[0]?.url ?? '', 2);
      await mona.completeUpload(id).expect(200);
      expect(await mona.listSection('recent')).toEqual(['file.txt']);

      await ali.removeGrant(folder.id, mona.externalId).expect(200);

      expect(await mona.listSection('recent')).toEqual([]);
    });

    it('hides files in trash', async () => {
      await mona.uploadFile('file.txt', 1, folder.id);
      expect(await mona.listSection('recent')).toEqual(['file.txt']);

      await ali.trash(folder.id).expect(200);

      expect(await mona.listSection('recent')).toEqual([]);
    });
  });
});
