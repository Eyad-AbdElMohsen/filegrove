import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateDownloads1798146000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "downloads" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "userId" uuid NOT NULL,
        "nodeIds" uuid[] NOT NULL,
        "fileName" text NOT NULL,
        "status" text NOT NULL DEFAULT 'pending',
        "fileId" uuid,
        "archivedFileIds" uuid[] NOT NULL DEFAULT '{}',
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "expiresAt" timestamptz NOT NULL,
        CONSTRAINT "PK_downloads" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_downloads_status"
          CHECK ("status" IN ('pending', 'ready', 'failed')),
        CONSTRAINT "CHK_downloads_fileId"
          CHECK (("status" = 'ready') = ("fileId" IS NOT NULL)),
        CONSTRAINT "FK_downloads_userId" FOREIGN KEY ("userId")
          REFERENCES "users" ("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_downloads_userId" ON "downloads" ("userId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_downloads_expiresAt" ON "downloads" ("expiresAt")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "downloads"`);
  }
}
