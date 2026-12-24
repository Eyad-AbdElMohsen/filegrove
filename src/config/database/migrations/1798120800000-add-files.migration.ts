import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFiles1798120800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "nodes"
        ADD "fileId" uuid,
        ADD "mimeType" text,
        ADD "sizeBytes" bigint,
        ADD CONSTRAINT "UQ_nodes_fileId" UNIQUE ("fileId"),
        ADD CONSTRAINT "CHK_nodes_file" CHECK (
          CASE "type"
            WHEN 'file' THEN num_nulls("fileId", "mimeType", "sizeBytes") = 0
            ELSE num_nonnulls("fileId", "mimeType", "sizeBytes") = 0
          END
        ),
        ADD CONSTRAINT "CHK_nodes_sizeBytes" CHECK ("sizeBytes" >= 0)
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodes_ownerId_sizeBytes_id"
      ON "nodes" ("ownerId", "sizeBytes", "id") WHERE "type" = 'file'
    `);
    await queryRunner.query(`
      CREATE TABLE "storageDeletions" (
        "fileId" uuid NOT NULL,
        "storageUploadId" text,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_storageDeletions" PRIMARY KEY ("fileId")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "storageDeletions"`);
    await queryRunner.query(`DROP INDEX "IDX_nodes_ownerId_sizeBytes_id"`);
    await queryRunner.query(`
      ALTER TABLE "nodes"
        DROP CONSTRAINT "CHK_nodes_sizeBytes",
        DROP CONSTRAINT "CHK_nodes_file",
        DROP CONSTRAINT "UQ_nodes_fileId",
        DROP "sizeBytes",
        DROP "mimeType",
        DROP "fileId"
    `);
  }
}
