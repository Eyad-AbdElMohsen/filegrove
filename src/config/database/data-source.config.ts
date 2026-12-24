import { DataSource } from 'typeorm';
import { validateEnvironment } from '../environment/validate-environment.utility.js';
import { createDatabaseOptions } from './database.config.js';

/** Used by the TypeORM CLI to run migrations. */
export const dataSource = new DataSource(
  createDatabaseOptions(validateEnvironment(process.env).DATABASE_URL),
);
