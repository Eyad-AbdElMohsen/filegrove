import type { DataSourceOptions } from 'typeorm';

export function createDatabaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    synchronize: false,
    entities: [],
    migrations: [],
    migrationsTransactionMode: 'each',
  };
}
