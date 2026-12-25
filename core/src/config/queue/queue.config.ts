import type { BullRootModuleOptions } from '@nestjs/bullmq';
import { createPostgresBackend } from 'bullmq';
import type { ClientBase } from 'pg';

/** Jobs live in the same PostgreSQL, in their own schema named `bullmq`. */
export function createQueueOptions(url: string): BullRootModuleOptions {
  return {
    connection: {
      connectionString: url,
      max: 2,
      onConnect: ignoreConnectionError,
    },
    backendFactory: createPostgresBackend,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 60_000 },
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  };
}

/**
 * BullMQ does not listen for errors on a connection it uses in a transaction,
 * and Node.js stops the process on an error nobody listens for. With a
 * listener, only the next query on that connection fails.
 */
function ignoreConnectionError(client: ClientBase): void {
  client.on('error', () => undefined);
}
