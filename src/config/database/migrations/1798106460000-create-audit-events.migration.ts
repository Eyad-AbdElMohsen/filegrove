import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuditEvents1798106460000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "auditEvents" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "action" text NOT NULL,
        "actorId" uuid NOT NULL,
        "nodeIds" uuid[] NOT NULL,
        "metadata" jsonb NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_auditEvents" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE FUNCTION "rejectAuditEventChange"() RETURNS trigger
      LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'auditEvents is append-only';
      END
      $$
    `);
    await queryRunner.query(`
      CREATE TRIGGER "TRG_auditEvents_appendOnly"
      BEFORE UPDATE OR DELETE OR TRUNCATE ON "auditEvents"
      FOR EACH STATEMENT EXECUTE FUNCTION "rejectAuditEventChange"()
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "auditEvents"`);
    await queryRunner.query(`DROP FUNCTION "rejectAuditEventChange"()`);
  }
}
