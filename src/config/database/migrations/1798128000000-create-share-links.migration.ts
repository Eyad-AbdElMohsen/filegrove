import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShareLinks1798128000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "shareLinks" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "nodeId" uuid NOT NULL,
        "creatorId" uuid NOT NULL,
        "passwordHash" text,
        "expiresAt" timestamptz,
        "allowDownload" boolean NOT NULL,
        "version" integer NOT NULL DEFAULT 1,
        "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_shareLinks" PRIMARY KEY ("id"),
        CONSTRAINT "FK_shareLinks_nodeId" FOREIGN KEY ("nodeId")
          REFERENCES "nodes" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_shareLinks_creatorId" FOREIGN KEY ("creatorId")
          REFERENCES "users" ("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_shareLinks_nodeId_createdAt_id"
      ON "shareLinks" ("nodeId", "createdAt", "id")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "shareLinks"`);
  }
}
