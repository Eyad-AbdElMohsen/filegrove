import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { DataSource } from 'typeorm';

@Injectable()
export class JobSchedulesService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Makes a job run on a cron schedule, in UTC. Call it on every start. BullMQ
   * fails when two instances save one schedule at the same time, so they take
   * turns.
   */
  async save(queue: Queue, jobName: string, pattern: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtextextended('schedule:' || $1, 0))`,
        [jobName],
      );

      // Saving again would drop a run that is overdue after a long stop.
      const current = await queue.getJobScheduler(jobName);

      if (current?.pattern === pattern) {
        return;
      }

      await queue.upsertJobScheduler(
        jobName,
        { pattern, tz: 'UTC' },
        { name: jobName },
      );
    });
  }
}
