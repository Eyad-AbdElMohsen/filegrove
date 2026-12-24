import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTrash1798113600000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // The container is never null, so it can lead plain indexes and joins. It
    // is an ordinary column because TypeORM keeps extra state for generated ones.
    await queryRunner.query(`
      ALTER TABLE "nodes"
        ADD COLUMN "trashedAt" timestamptz(3),
        ADD COLUMN "containerId" uuid
    `);
    await queryRunner.query(
      `UPDATE "nodes" SET "containerId" = COALESCE("parentId", "treeOwnerId")`,
    );
    await queryRunner.query(`
      ALTER TABLE "nodes"
        ALTER COLUMN "containerId" SET NOT NULL,
        ADD CONSTRAINT "CHK_nodes_containerId"
          CHECK ("containerId" = COALESCE("parentId", "treeOwnerId"))
    `);

    // Items in trash give up their name. The order is the order of a folder
    // page, so a page reads only its own rows.
    await queryRunner.query(
      `DROP INDEX "UQ_nodes_treeOwnerId_parentId_type_name"`,
    );
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_nodes_containerId_type_name"
      ON "nodes" ("containerId", "type" DESC, "name")
      WHERE "trashedAt" IS NULL
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodes_ownerId_trashedAt_id"
      ON "nodes" ("ownerId", "trashedAt", "id")
      WHERE "trashedAt" IS NOT NULL
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodes_trashedAt" ON "nodes" ("trashedAt")
      WHERE "trashedAt" IS NOT NULL
    `);

    // RESTRICT checks each row at once, so a folder and its contents could not
    // be deleted in one statement. NO ACTION checks when the statement ends.
    await queryRunner.query(
      `ALTER TABLE "nodes" DROP CONSTRAINT "FK_nodes_parentId"`,
    );
    await queryRunner.query(`
      ALTER TABLE "nodes" ADD CONSTRAINT "FK_nodes_parentId"
      FOREIGN KEY ("parentId") REFERENCES "nodes" ("id") ON DELETE NO ACTION
    `);

    // Jobs have no user. The way down keeps this, since the events must stay.
    await queryRunner.query(
      `ALTER TABLE "auditEvents" ALTER COLUMN "actorId" DROP NOT NULL`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // Without the column, items in trash would show up for everyone again.
    await queryRunner.query(`
      DO $$ BEGIN
        IF EXISTS (SELECT 1 FROM "nodes" WHERE "trashedAt" IS NOT NULL) THEN
          RAISE EXCEPTION 'Empty the trash before reverting this migration';
        END IF;
      END $$
    `);
    await queryRunner.query(
      `ALTER TABLE "nodes" DROP CONSTRAINT "FK_nodes_parentId"`,
    );
    await queryRunner.query(`
      ALTER TABLE "nodes" ADD CONSTRAINT "FK_nodes_parentId"
      FOREIGN KEY ("parentId") REFERENCES "nodes" ("id") ON DELETE RESTRICT
    `);
    await queryRunner.query(`
      ALTER TABLE "nodes"
        DROP COLUMN "containerId",
        DROP COLUMN "trashedAt"
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_nodes_treeOwnerId_parentId_type_name"
      ON "nodes" ("treeOwnerId", "parentId", "type" DESC, "name")
      NULLS NOT DISTINCT
    `);
  }
}
