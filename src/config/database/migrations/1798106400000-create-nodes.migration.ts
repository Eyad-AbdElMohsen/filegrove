import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNodes1798106400000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "nodes" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "treeOwnerId" uuid NOT NULL,
        "ownerId" uuid NOT NULL,
        "parentId" uuid,
        "type" text NOT NULL,
        "name" text NOT NULL,
        "depth" integer NOT NULL,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_nodes" PRIMARY KEY ("id"),
        CONSTRAINT "FK_nodes_treeOwnerId" FOREIGN KEY ("treeOwnerId")
          REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_nodes_ownerId" FOREIGN KEY ("ownerId")
          REFERENCES "users" ("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_nodes_parentId" FOREIGN KEY ("parentId")
          REFERENCES "nodes" ("id") ON DELETE RESTRICT,
        CONSTRAINT "CHK_nodes_type" CHECK ("type" IN ('folder', 'file')),
        CONSTRAINT "CHK_nodes_depth" CHECK (
          "depth" BETWEEN 1 AND CASE "type" WHEN 'folder' THEN 31 ELSE 32 END
        ),
        CONSTRAINT "CHK_nodes_parentId" CHECK ("parentId" <> "id")
      )
    `);

    // NULLS NOT DISTINCT makes names unique at the drive root as well. The order
    // is the order of a folder page, so a page reads only its own rows.
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_nodes_treeOwnerId_parentId_type_name"
      ON "nodes" ("treeOwnerId", "parentId", "type" DESC, "name")
      NULLS NOT DISTINCT
    `);
    await queryRunner.query(
      `CREATE INDEX "IDX_nodes_parentId" ON "nodes" ("parentId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_nodes_ownerId" ON "nodes" ("ownerId")`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "nodes"`);
  }
}
