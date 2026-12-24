import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsers1798102800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "externalId" text NOT NULL,
        "name" text NOT NULL,
        "status" text NOT NULL DEFAULT 'active',
        "storageLimitBytes" bigint NOT NULL,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_externalId" UNIQUE ("externalId"),
        CONSTRAINT "CHK_users_status"
          CHECK ("status" IN ('active', 'suspended')),
        CONSTRAINT "CHK_users_storageLimitBytes"
          CHECK ("storageLimitBytes" BETWEEN 0 AND 9007199254740991)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
