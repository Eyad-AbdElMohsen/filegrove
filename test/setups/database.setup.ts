import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { runMigrations } from 'bullmq';
import pg from 'pg';
import { DataSource } from 'typeorm';
import type { TestProject } from 'vitest/node';
import { createDatabaseOptions } from '../../src/config/database/database.config.js';
import '../types/provided-context.type.js';

/** Starts one real PostgreSQL for the run and applies every migration to it. */
export default async function setup(
  project: TestProject,
): Promise<() => Promise<void>> {
  const container = await new PostgreSqlContainer('postgres:16-alpine')
    // Every test file starts its own app, with its own connections.
    .withCommand(['postgres', '-c', 'max_connections=300'])
    .start();
  const databaseUrl = container.getConnectionUri();
  const dataSource = new DataSource(createDatabaseOptions(databaseUrl));

  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
  await migrateQueue(databaseUrl);

  project.provide('databaseUrl', databaseUrl);

  return async () => {
    await container.stop();
  };
}

async function migrateQueue(databaseUrl: string): Promise<void> {
  const client = new pg.Client({ connectionString: databaseUrl });

  await client.connect();
  await runMigrations(client);
  await client.end();
}
