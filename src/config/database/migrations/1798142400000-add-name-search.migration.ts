import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNameSearch1798142400000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // Both come with PostgreSQL, and the owner of the database may add them.
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS btree_gin`);
    await queryRunner.query(`
      CREATE INDEX "IDX_nodes_treeOwnerId_name_search"
      ON "nodes" USING gin ("treeOwnerId", "name" gin_trgm_ops)
    `);
    // Finds the other drives a user has items in, without reading their own.
    await queryRunner.query(`
      CREATE INDEX "IDX_nodes_ownerId_treeOwnerId"
      ON "nodes" ("ownerId", "treeOwnerId")
      WHERE "ownerId" <> "treeOwnerId"
    `);
  }

  /** Keeps the extensions, because something else may use them. */
  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_nodes_ownerId_treeOwnerId"`);
    await queryRunner.query(`DROP INDEX "IDX_nodes_treeOwnerId_name_search"`);
  }
}
