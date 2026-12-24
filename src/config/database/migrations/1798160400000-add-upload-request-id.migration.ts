import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUploadRequestId1798160400000 implements MigrationInterface {
  name = 'AddUploadRequestId1798160400000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "uploads" ADD "requestId" uuid`);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_uploads_userId_requestId"
      ON "uploads" ("userId", "requestId")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "uploads" DROP COLUMN "requestId"`);
  }
}
