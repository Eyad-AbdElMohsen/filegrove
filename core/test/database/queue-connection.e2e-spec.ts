import { PostgresConnection, type PostgresPoolConfig } from 'bullmq';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { createQueueOptions } from '../../src/config/queue/queue.config.js';
import '../types/provided-context.type.js';

describe('Queue connection', () => {
  const databaseUrl = inject('databaseUrl');
  const { connection } = createQueueOptions(databaseUrl);
  const queueConnection = new PostgresConnection(
    connection as PostgresPoolConfig,
  );
  const admin = new pg.Client({ connectionString: databaseUrl });

  beforeAll(async () => {
    await admin.connect();
  });

  afterAll(async () => {
    await queueConnection.close();
    await admin.end();
  });

  // Without a listener, Node.js stops the whole process on such an error.
  it('survives a database that closes a connection inside a transaction', async () => {
    const client = (await queueConnection.pool.connect()) as pg.PoolClient;
    const result = await client.query<{ pid: number }>(
      'SELECT pg_backend_pid() AS pid',
    );
    await client.query('BEGIN');

    const closed = new Promise((resolve) => client.once('end', resolve));
    await admin.query('SELECT pg_terminate_backend($1)', [result.rows[0]?.pid]);
    await closed;

    await expect(client.query('COMMIT')).rejects.toThrow();
    client.release();
    await expect(queueConnection.pool.query('SELECT 1')).resolves.toBeDefined();
  });
});
