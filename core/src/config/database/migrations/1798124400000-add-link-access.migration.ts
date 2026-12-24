import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLinkAccess1798124400000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "nodes"
        ADD "linkAccess" text,
        ADD "linkAccessSetById" uuid,
        ADD CONSTRAINT "CHK_nodes_linkAccess"
          CHECK ("linkAccess" IN ('viewer', 'editor')),
        ADD CONSTRAINT "CHK_nodes_linkAccessSetById"
          CHECK (num_nulls("linkAccess", "linkAccessSetById") IN (0, 2)),
        ADD CONSTRAINT "FK_nodes_linkAccessSetById"
          FOREIGN KEY ("linkAccessSetById")
          REFERENCES "users" ("id") ON DELETE RESTRICT
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "nodes"
        DROP CONSTRAINT "FK_nodes_linkAccessSetById",
        DROP CONSTRAINT "CHK_nodes_linkAccessSetById",
        DROP CONSTRAINT "CHK_nodes_linkAccess",
        DROP "linkAccessSetById",
        DROP "linkAccess"
    `);
  }
}
