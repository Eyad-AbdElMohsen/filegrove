import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAuditRetention1798164000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "auditRetentions" (
        "category" text NOT NULL,
        "days" integer,
        CONSTRAINT "PK_auditRetentions" PRIMARY KEY ("category"),
        CONSTRAINT "CHK_auditRetentions_category"
          CHECK ("category" IN ('content', 'access', 'deletion')),
        CONSTRAINT "CHK_auditRetentions_days" CHECK ("days" >= 1)
      )
    `);
    // The cleanup looks for old events of some actions between many others.
    await queryRunner.query(`
      CREATE INDEX "IDX_auditEvents_action_createdAt"
      ON "auditEvents" ("action", "createdAt")
    `);
    // Only the cleanup turns this setting on, for one transaction. So a delete
    // by mistake still fails, and nothing can update or truncate the history.
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION "rejectAuditEventChange"() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        IF TG_OP = 'DELETE'
          AND current_setting('filegrove.auditCleanup', true) = 'on'
        THEN
          RETURN NULL;
        END IF;

        RAISE EXCEPTION 'auditEvents is append-only';
      END
      $$
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION "rejectAuditEventChange"() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'auditEvents is append-only';
      END
      $$
    `);
    await queryRunner.query(`DROP INDEX "IDX_auditEvents_action_createdAt"`);
    await queryRunner.query(`DROP TABLE "auditRetentions"`);
  }
}
