import { randomUUID } from 'node:crypto';
import { getQueueToken } from '@nestjs/bullmq';
import type { INestApplication } from '@nestjs/common';
import type { Queue } from 'bullmq';
import request from 'supertest';
import type { Test } from 'supertest';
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
  AUDIT_CLEANUP_BATCH_SIZE,
  AUDIT_CLEANUP_JOB,
  AUDIT_QUEUE,
} from '../../src/modules/files/audit/constants/audit-cleanup.constant.js';
import { AuditAction } from '../../src/modules/files/audit/enums/audit-action.enum.js';
import { AuditCleanupJob } from '../../src/modules/files/audit/jobs/audit-cleanup.job.js';
import { AuditCleanupService } from '../../src/modules/files/audit/services/audit-cleanup.service.js';
import { TEST_API_KEY } from '../constants/test-environment.constant.js';
import { addAuditEvents } from '../utilities/add-audit-events.utility.js';
import { createFilesClient } from '../utilities/create-files-client.utility.js';
import { createTestApplication } from '../utilities/create-test-application.utility.js';

const KEEP_FOREVER = {
  contentDays: null,
  accessDays: null,
  deletionDays: null,
};

// The retention is for the whole install, and other test files share the
// database. So only this file sets it, and only to days they never reach.
describe('Audit retention', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApplication();
  });

  afterAll(async () => {
    await update(KEEP_FOREVER);
    await app.close();
  });

  beforeEach(async () => {
    await update(KEEP_FOREVER).expect(200);
  });

  function update(input: object): Test {
    return request(app.getHttpServer())
      .patch('/v1/audit-retention')
      .set('X-API-Key', TEST_API_KEY)
      .send(input);
  }

  async function listActions(nodeId: string): Promise<string[]> {
    const rows = await app
      .get(DataSource)
      .query<{ action: string }[]>(
        `SELECT "action" FROM "auditEvents" WHERE "nodeIds" @> ARRAY[$1::uuid] ORDER BY "action"`,
        [nodeId],
      );

    return rows.map(({ action }) => action);
  }

  describe('settings', () => {
    it('changes only what is sent', async () => {
      await update({ contentDays: 90, accessDays: 1095 }).expect(200);

      const response = await update({ contentDays: null }).expect(200);

      const expected = { ...KEEP_FOREVER, accessDays: 1095 };
      expect(response.body).toEqual(expected);
      await update({}).expect(200, expected);
      await request(app.getHttpServer())
        .get('/v1/audit-retention')
        .set('X-API-Key', TEST_API_KEY)
        .expect(200, expected);
    });

    it.each([0, -1, 1.5, '90', 36_501])('refuses %s days', async (days) => {
      await update({ contentDays: days }).expect(400);
    });

    it('is only for the host app', async () => {
      const mona = await createFilesClient(app);

      await mona.get('/audit-retention').expect(401);
      await mona.patch('/audit-retention', { contentDays: 1 }).expect(401);
    });
  });

  describe('cleanup', () => {
    it('keeps everything until a retention is set', async () => {
      const nodeId = randomUUID();
      await addAuditEvents(app, nodeId, {
        action: AuditAction.NodesMoved,
        daysAgo: 5000,
      });

      await app.get(AuditCleanupService).deleteExpiredEvents();

      expect(await listActions(nodeId)).toEqual(['nodesMoved']);
    });

    it('gives each category its own number of days', async () => {
      const nodeId = randomUUID();
      await Promise.all(
        [
          { action: AuditAction.NodeRenamed, daysAgo: 91 },
          { action: AuditAction.NodesMoved, daysAgo: 89 },
          { action: AuditAction.GrantRemoved, daysAgo: 1096 },
          { action: AuditAction.GrantSet, daysAgo: 1094 },
          { action: AuditAction.NodesTrashed, daysAgo: 5000 },
        ].map((events) => addAuditEvents(app, nodeId, events)),
      );
      await update({ contentDays: 90, accessDays: 1095 }).expect(200);

      await app.get(AuditCleanupService).deleteExpiredEvents();

      expect(await listActions(nodeId)).toEqual([
        'grantSet',
        'nodesMoved',
        'nodesTrashed',
      ]);
    });

    it('deletes more events than one batch holds', async () => {
      const nodeId = randomUUID();
      await addAuditEvents(app, nodeId, {
        action: AuditAction.NodesDeleted,
        daysAgo: 91,
        count: AUDIT_CLEANUP_BATCH_SIZE + 1,
      });
      await update({ deletionDays: 90 }).expect(200);

      await app.get(AuditCleanupService).deleteExpiredEvents();

      expect(await listActions(nodeId)).toEqual([]);
    });

    it('leaves the history closed to every other delete', async () => {
      await app.get(AuditCleanupService).deleteExpiredEvents();

      await expect(
        app.get(DataSource).query(`DELETE FROM "auditEvents"`),
      ).rejects.toThrow(/append-only/);
    });

    it.each([
      `UPDATE "auditEvents" SET "action" = 'x'`,
      `TRUNCATE "auditEvents"`,
    ])('refuses %s even during a cleanup', async (statement) => {
      const change = app.get(DataSource).transaction(async (manager) => {
        await manager.query(
          `SELECT set_config('filegrove.auditCleanup', 'on', true)`,
        );
        await manager.query(statement);
      });

      await expect(change).rejects.toThrow(/append-only/);
    });

    it('runs from the queue, on a daily schedule', async () => {
      const queue = app.get<Queue>(getQueueToken(AUDIT_QUEUE));
      const nodeId = randomUUID();
      await addAuditEvents(app, nodeId, {
        action: AuditAction.NodesMoved,
        daysAgo: 91,
      });
      await update({ contentDays: 90 }).expect(200);

      await app.get(AuditCleanupJob).worker.resume();
      await queue.add(AUDIT_CLEANUP_JOB, {});

      await vi.waitFor(
        async () => {
          expect(await listActions(nodeId)).toEqual([]);
        },
        { timeout: 4000, interval: 100 },
      );
      expect(await queue.getJobSchedulersCount()).toBe(1);
    });
  });
});
