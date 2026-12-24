import type { Response, Test } from 'supertest';
import type { DataSource, QueryRunner } from 'typeorm';
import { expect, vi } from 'vitest';

const DRIVE_KEY = `hashtextextended('drive:' || $1, 0)`;

/**
 * Holds the lock of a drive, sends a request that has to wait for it, makes a
 * change, and lets the request go on. Returns the response.
 */
export async function changeWhileWaiting(
  dataSource: DataSource,
  treeOwnerId: string,
  sendRequest: () => Test,
  makeChange: (queryRunner: QueryRunner) => Promise<unknown>,
): Promise<Response> {
  const queryRunner = dataSource.createQueryRunner();

  try {
    await queryRunner.startTransaction();
    await queryRunner.query(`SELECT pg_advisory_xact_lock(${DRIVE_KEY})`, [
      treeOwnerId,
    ]);
    const waitingResponse = sendRequest().then((response) => response);

    await vi.waitFor(async () => {
      const waitingLocks: unknown = await queryRunner.query(
        `SELECT 1 FROM pg_locks
         WHERE "locktype" = 'advisory' AND NOT "granted"
           AND ("classid"::bigint << 32) | "objid"::bigint = ${DRIVE_KEY}`,
        [treeOwnerId],
      );
      expect(waitingLocks).toHaveLength(1);
    });
    await makeChange(queryRunner);
    await queryRunner.commitTransaction();

    return await waitingResponse;
  } finally {
    await queryRunner.release();
  }
}
