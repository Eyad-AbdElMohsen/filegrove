import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { DataSource } from 'typeorm';
import {
  TRASH_CLEANUP_JOB,
  TRASH_CLEANUP_SCHEDULE,
  TRASH_QUEUE,
} from '../constants/trash.constant.js';

@Injectable()
export class TrashScheduleService implements OnApplicationBootstrap {
  constructor(
    private readonly dataSource: DataSource,
    @InjectQueue(TRASH_QUEUE) private readonly queue: Queue,
  ) {}

  /**
   * Runs on every start. BullMQ fails when two instances save one schedule at
   * the same time, so they take turns.
   */
  async onApplicationBootstrap(): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtextextended('schedule:' || $1, 0))`,
        [TRASH_CLEANUP_JOB],
      );

      // Saving again would drop a run that is overdue after a long stop.
      const current = await this.queue.getJobScheduler(TRASH_CLEANUP_JOB);

      if (current?.pattern === TRASH_CLEANUP_SCHEDULE) {
        return;
      }

      await this.queue.upsertJobScheduler(
        TRASH_CLEANUP_JOB,
        { pattern: TRASH_CLEANUP_SCHEDULE, tz: 'UTC' },
        { name: TRASH_CLEANUP_JOB },
      );
    });
  }
}
