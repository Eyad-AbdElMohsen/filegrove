import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNodeStarsAndRecents1798138800000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "nodeStars" (
        "userId" uuid NOT NULL,
        "nodeId" uuid NOT NULL,
        "starredAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_nodeStars" PRIMARY KEY ("userId", "nodeId"),
        CONSTRAINT "FK_nodeStars_userId" FOREIGN KEY ("userId")
          REFERENCES "users" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_nodeStars_nodeId" FOREIGN KEY ("nodeId")
          REFERENCES "nodes" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodeStars_nodeId" ON "nodeStars" ("nodeId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodeStars_userId_starredAt_nodeId"
      ON "nodeStars" ("userId", "starredAt", "nodeId")
    `);
    await queryRunner.query(`
      CREATE TABLE "nodeRecents" (
        "userId" uuid NOT NULL,
        "nodeId" uuid NOT NULL,
        "usedAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_nodeRecents" PRIMARY KEY ("userId", "nodeId"),
        CONSTRAINT "FK_nodeRecents_userId" FOREIGN KEY ("userId")
          REFERENCES "users" ("id") ON DELETE CASCADE,
        CONSTRAINT "FK_nodeRecents_nodeId" FOREIGN KEY ("nodeId")
          REFERENCES "nodes" ("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodeRecents_nodeId" ON "nodeRecents" ("nodeId")
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodeRecents_userId_usedAt_nodeId"
      ON "nodeRecents" ("userId", "usedAt", "nodeId")
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "nodeRecents"`);
    await queryRunner.query(`DROP TABLE "nodeStars"`);
  }
}
