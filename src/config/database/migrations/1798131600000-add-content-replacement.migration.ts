import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddContentReplacement1798131600000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "uploads"
        ADD "payerId" uuid,
        ADD "replacedFileId" uuid,
        ADD CONSTRAINT "FK_uploads_payerId" FOREIGN KEY ("payerId")
          REFERENCES "users" ("id") ON DELETE RESTRICT
    `);
    await queryRunner.query(`UPDATE "uploads" SET "payerId" = "userId"`);
    await queryRunner.query(
      `ALTER TABLE "uploads" ALTER "payerId" SET NOT NULL`,
    );
    await queryRunner.query(`DROP INDEX "IDX_uploads_userId"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_uploads_payerId" ON "uploads" ("payerId")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // These uploads would become new files without the columns.
    await queryRunner.query(`
      WITH "closed" AS (
        DELETE FROM "uploads"
        WHERE "replacedFileId" IS NOT NULL
        RETURNING "id", "storageUploadId"
      )
      INSERT INTO "storageDeletions" ("fileId", "storageUploadId")
      SELECT "id", "storageUploadId" FROM "closed"
    `);
    await queryRunner.query(`DROP INDEX "IDX_uploads_payerId"`);
    await queryRunner.query(
      `CREATE INDEX "IDX_uploads_userId" ON "uploads" ("userId")`,
    );
    await queryRunner.query(`
      ALTER TABLE "uploads"
        DROP CONSTRAINT "FK_uploads_payerId",
        DROP "replacedFileId",
        DROP "payerId"
    `);
  }
}
