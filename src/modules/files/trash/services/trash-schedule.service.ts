import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobSchedulesService } from '../../../schedules/services/job-schedules.service.js';
import {
  TRASH_CLEANUP_JOB,
  TRASH_CLEANUP_SCHEDULE,
  TRASH_QUEUE,
} from '../constants/trash.constant.js';

@Injectable()
export class TrashScheduleService implements OnApplicationBootstrap {
  constructor(
    private readonly jobSchedulesService: JobSchedulesService,
    @InjectQueue(TRASH_QUEUE) private readonly queue: Queue,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.jobSchedulesService.save(
      this.queue,
      TRASH_CLEANUP_JOB,
      TRASH_CLEANUP_SCHEDULE,
    );
  }
}
