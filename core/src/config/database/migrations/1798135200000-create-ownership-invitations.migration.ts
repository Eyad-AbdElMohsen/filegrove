import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOwnershipInvitations1798135200000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "ownershipInvitations" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "nodeId" uuid NOT NULL,
        "fromUserId" uuid NOT NULL,
        "toUserId" uuid NOT NULL,
        "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_ownershipInvitations" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_ownershipInvitations_nodeId" UNIQUE ("nodeId"),
        CONSTRAINT "CHK_ownershipInvitations_toUserId"
          CHECK ("toUserId" <> "fromUserId"),
        CONSTRAINT "FK_ownershipInvitations_nodeId" FOREIGN KEY ("nodeId")
          REFERENCES "nodes" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_ownershipInvitations_fromUserId"
          FOREIGN KEY ("fromUserId")
          REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_ownershipInvitations_toUserId" FOREIGN KEY ("toUserId")
          REFERENCES "users" ("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_ownershipInvitations_fromUserId_createdAt_id"
      ON "ownershipInvitations" ("fromUserId", "createdAt", "id")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_ownershipInvitations_toUserId_createdAt_id"
      ON "ownershipInvitations" ("toUserId", "createdAt", "id")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "ownershipInvitations"`);
  }
}
