import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { createDatabaseOptions } from '../../src/config/database/database.config.js';
import '../types/provided-context.type.js';

/** Starts one real PostgreSQL for the run and applies every migration to it. */
export default async function setup(
  project: TestProject,
): Promise<() => Promise<void>> {
  const container = await new PostgreSqlContainer('postgres:16-alpine').start();
  const databaseUrl = container.getConnectionUri();
  const dataSource = new DataSource(createDatabaseOptions(databaseUrl));

  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();

  project.provide('databaseUrl', databaseUrl);

  return async () => {
    await container.stop();
  };
}
