import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUploads1798117200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "uploads" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "userId" uuid NOT NULL,
        "parentId" uuid,
        "fileName" text NOT NULL,
        "mimeType" text NOT NULL,
        "sizeBytes" bigint NOT NULL,
        "partSizeBytes" bigint NOT NULL,
        "storageKey" text NOT NULL,
        "storageUploadId" text NOT NULL,
        "expiresAt" timestamptz NOT NULL,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_uploads" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_uploads_storageKey" UNIQUE ("storageKey"),
        CONSTRAINT "CHK_uploads_sizeBytes" CHECK ("sizeBytes" >= 0),
        CONSTRAINT "CHK_uploads_partSizeBytes" CHECK ("partSizeBytes" > 0),
        CONSTRAINT "FK_uploads_userId" FOREIGN KEY ("userId")
          REFERENCES "users" ("id") ON DELETE RESTRICT
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "uploads"`);
  }
}
