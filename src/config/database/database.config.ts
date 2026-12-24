import type { DataSourceOptions } from 'typeorm';
import { User } from '../../modules/users/entities/user.entity.js';
import { CreateUsers1798102800000 } from './migrations/1798102800000-create-users.migration.js';

export function createDatabaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    synchronize: false,
    entities: [User],
    migrations: [CreateUsers1798102800000],
    migrationsTransactionMode: 'each',
    // Makes ids with gen_random_uuid(), which PostgreSQL has built in.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // Sizes are bigint in the database and stay below Number.MAX_SAFE_INTEGER.
    parseInt8: true,
  };
}
