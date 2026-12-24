import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNodeGrants1798110000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "nodeGrants" (
        "nodeId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "role" text NOT NULL,
        "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_nodeGrants" PRIMARY KEY ("nodeId", "userId"),
        CONSTRAINT "FK_nodeGrants_nodeId" FOREIGN KEY ("nodeId")
          REFERENCES "nodes" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_nodeGrants_userId" FOREIGN KEY ("userId")
          REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_nodeGrants_role" CHECK ("role" IN ('viewer', 'editor'))
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodeGrants_userId_createdAt_nodeId"
      ON "nodeGrants" ("userId", "createdAt", "nodeId")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "nodeGrants"`);
  }
}
