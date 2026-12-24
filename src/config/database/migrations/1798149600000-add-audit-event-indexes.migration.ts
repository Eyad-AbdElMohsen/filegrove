import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAuditEventIndexes1798149600000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // Cursors hold milliseconds, so more exact times would skip events.
    await queryRunner.query(`
      ALTER TABLE "auditEvents" ALTER COLUMN "createdAt" TYPE timestamptz(3)
    `);
    // now() is when the transaction began, and one that waited for a lock would
    // look older than the change it waited for.
    await queryRunner.query(`
      ALTER TABLE "auditEvents"
      ALTER COLUMN "createdAt" SET DEFAULT clock_timestamp()
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_auditEvents_createdAt_id"
      ON "auditEvents" ("createdAt", "id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_auditEvents_nodeIds"
      ON "auditEvents" USING gin ("nodeIds")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_auditEvents_nodeIds"`);
    await queryRunner.query(`DROP INDEX "IDX_auditEvents_createdAt_id"`);
    await queryRunner.query(`
      ALTER TABLE "auditEvents"
        ALTER COLUMN "createdAt" SET DEFAULT now(),
        ALTER COLUMN "createdAt" TYPE timestamptz
    `);
  }
}
