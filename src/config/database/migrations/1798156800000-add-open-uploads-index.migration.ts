import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOpenUploadsIndex1798156800000 implements MigrationInterface {
  name = 'AddOpenUploadsIndex1798156800000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE INDEX "IDX_uploads_userId_expiresAt_id"
      ON "uploads" ("userId", "expiresAt", "id")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_uploads_userId_expiresAt_id"`);
  }
}
