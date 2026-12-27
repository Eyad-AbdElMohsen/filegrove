import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap } from '@nestjs/common';
import { Queue } from 'bullmq';
import { JobSchedulesService } from '../../../schedules/services/job-schedules.service.js';
import {
  AUDIT_CLEANUP_JOB,
  AUDIT_CLEANUP_SCHEDULE,
  AUDIT_QUEUE,
} from '../constants/audit-cleanup.constant.js';

@Injectable()
export class AuditScheduleService implements OnApplicationBootstrap {
  constructor(
    private readonly jobSchedulesService: JobSchedulesService,
    @InjectQueue(AUDIT_QUEUE) private readonly queue: Queue,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.jobSchedulesService.save(
      this.queue,
      AUDIT_CLEANUP_JOB,
      AUDIT_CLEANUP_SCHEDULE,
    );
  }
}
