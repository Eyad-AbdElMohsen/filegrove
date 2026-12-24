import { getQueueToken } from '@nestjs/bullmq';
import type { INestApplication } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  TRASH_CLEANUP_JOB,
  TRASH_QUEUE,
} from '../../src/modules/files/trash/constants/trash.constant.js';
import { TrashCleanupJob } from '../../src/modules/files/trash/jobs/trash-cleanup.job.js';
import { TrashCleanupService } from '../../src/modules/files/trash/services/trash-cleanup.service.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';
import type { FilesClient } from '../utilities/files-client.utility.js';

describe('Trash cleanup', () => {
  let app: INestApplication<App>;
  let ali: FilesClient;
  let mona: FilesClient;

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
  });

  async function trashDaysAgo(nodeId: string, days: number): Promise<void> {
    await app.get(DataSource).query(
      `UPDATE "nodes" SET "trashedAt" = now() - $2 * interval '1 day'
       WHERE "id" = $1`,
      [nodeId, days],
    );
  }

  it('deletes after 30 days, and returns what others own', async () => {
    const old = await ali.createFolder('Old');
    const recent = await ali.createFolder('Recent');
    await ali.setGrant(old.id, mona.externalId, 'editor').expect(200);
    const monasFolder = await mona.createFolder('Mona', old.id);
    const alisInside = await ali.createFolder('Ali', monasFolder.id);
    await trashDaysAgo(old.id, 31);
    await trashDaysAgo(recent.id, 29);

    await app.get(TrashCleanupService).deleteExpiredNodes();

    expect(await ali.listTrash()).toEqual(['Recent']);
    expect(await mona.listNames(null)).toEqual(['Mona']);
    expect(await mona.listNames(monasFolder.id)).toEqual(['Ali']);
    await ali.get(`/nodes/${alisInside.id}`).expect(200);
  });

  it('handles expired items of two owners inside each other', async () => {
    const outer = await ali.createFolder('Outer');
    await ali.setGrant(outer.id, mona.externalId, 'editor').expect(200);
    const middle = await mona.createFolder('Middle', outer.id);
    const inner = await ali.createFolder('Inner', middle.id);
    await trashDaysAgo(outer.id, 40);
    await trashDaysAgo(middle.id, 35);

    await app.get(TrashCleanupService).deleteExpiredNodes();

    expect(await ali.listNames(null)).toEqual(['Inner']);
    await ali.get(`/nodes/${inner.id}`).expect(200);
    await mona.get(`/nodes/${middle.id}`).expect(404);
  });

  it('runs from the queue, on a daily schedule', async () => {
    const queue = app.get<Queue>(getQueueToken(TRASH_QUEUE));
    const folder = await ali.createFolder('Old');
    await trashDaysAgo(folder.id, 31);

    await app.get(TrashCleanupJob).worker.resume();
    await queue.add(TRASH_CLEANUP_JOB, {});

    await vi.waitFor(
      async () => {
        expect(await ali.listTrash()).toEqual([]);
      },
      { timeout: 4000, interval: 100 },
    );
    expect(await queue.getJobSchedulersCount()).toBe(1);
  });
});
