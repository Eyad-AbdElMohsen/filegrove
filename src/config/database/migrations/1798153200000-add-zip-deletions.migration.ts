import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddZipDeletions1798153200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "storageDeletions"
      ADD COLUMN "isZip" boolean NOT NULL DEFAULT false
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "storageDeletions" DROP COLUMN "isZip"
    `);
  }
}
