import 'reflect-metadata';
import { runMigrations } from 'bullmq';
import pg from 'pg';
import { validateEnvironment } from '../environment/validate-environment.utility.js';

/** Creates or updates the tables of BullMQ, which ships its own migrations. */
const pool = new pg.Pool({
  connectionString: validateEnvironment(process.env).DATABASE_URL,
});
const client = await pool.connect();

try {
  await runMigrations(client);
} finally {
  client.release();
  await pool.end();
}
