import { Module } from '@nestjs/common';
import { JobSchedulesService } from './services/job-schedules.service.js';

@Module({
  providers: [JobSchedulesService],
  exports: [JobSchedulesService],
})
export class SchedulesModule {}
