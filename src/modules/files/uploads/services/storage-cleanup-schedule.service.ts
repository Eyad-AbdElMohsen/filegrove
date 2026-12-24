import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobSchedulesService } from '../../../schedules/services/job-schedules.service.js';
import {
  STORAGE_CLEANUP_JOB,
  STORAGE_CLEANUP_QUEUE,
  STORAGE_CLEANUP_SCHEDULE,
} from '../constants/storage-cleanup.constant.js';

@Injectable()
export class StorageCleanupScheduleService implements OnApplicationBootstrap {
  constructor(
    private readonly jobSchedulesService: JobSchedulesService,
    @InjectQueue(STORAGE_CLEANUP_QUEUE) private readonly queue: Queue,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.jobSchedulesService.save(
      this.queue,
      STORAGE_CLEANUP_JOB,
      STORAGE_CLEANUP_SCHEDULE,
    );
  }
}
