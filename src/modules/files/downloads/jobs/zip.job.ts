import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { ZIP_QUEUE } from '../constants/download.constant.js';
import { BuildZipService } from '../services/build-zip.service.js';
import type { ZipJobData } from '../types/zip-job-data.type.js';

@Processor(ZIP_QUEUE)
export class ZipJob extends WorkerHost {
  private readonly logger = new Logger(ZipJob.name);

  constructor(private readonly buildZipService: BuildZipService) {
    super();
  }

  async process({ data }: Job<ZipJobData>): Promise<void> {
    await this.buildZipService.build(data.downloadId);
  }

  /** Also runs for a job that stopped too often without an error of its own. */
  @OnWorkerEvent('failed')
  async handleFailure(
    job: Job<ZipJobData> | undefined,
    error: Error,
  ): Promise<void> {
    const downloadId = job?.data.downloadId;
    this.logger.error(`Zip ${downloadId ?? 'unknown'} failed`, error.stack);

    // Without this time, the job will run again.
    if (!downloadId || !job.finishedOn) {
      return;
    }

    try {
      await this.buildZipService.markFailed(downloadId);
    } catch (updateError) {
      this.logWorkerError(
        updateError instanceof Error
          ? updateError
          : new Error(String(updateError)),
      );
    }
  }

  @OnWorkerEvent('error')
  logWorkerError(error: Error): void {
    this.logger.error('Zip worker error', error.stack);
  }
}
