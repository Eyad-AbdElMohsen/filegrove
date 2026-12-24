import type { BullRootModuleOptions } from '@nestjs/bullmq';
import { createPostgresBackend } from 'bullmq';

/** Jobs live in the same PostgreSQL, in their own schema named `bullmq`. */
export function createQueueOptions(url: string): BullRootModuleOptions {
  return {
    connection: { connectionString: url, max: 2 },
    backendFactory: createPostgresBackend,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 60_000 },
      removeOnComplete: 100,
      removeOnFail: 100,
    },
  };
}
