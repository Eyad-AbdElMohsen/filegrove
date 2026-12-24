import { InjectQueue } from '@nestjs/bullmq';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { DataSource } from 'typeorm';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import type { Node } from '../../data/entities/node.entity.js';
import { NodeRole } from '../../permissions/enums/node-role.enum.js';
import { NodeAccessService } from '../../permissions/services/node-access.service.js';
import {
  MAX_PENDING_ZIPS_PER_USER,
  ZIP_ATTEMPTS,
  ZIP_JOB,
  ZIP_LIFETIME_HOURS,
  ZIP_QUEUE,
  ZIP_RETRY_DELAY_MILLISECONDS,
} from '../constants/download.constant.js';
import { Download } from '../entities/download.entity.js';
import { DownloadStatus } from '../enums/download-status.enum.js';
import type { ZipJobData } from '../types/zip-job-data.type.js';
import { ZipContentsService } from './zip-contents.service.js';

const HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

@Injectable()
export class CreateDownloadService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly nodeAccessService: NodeAccessService,
    private readonly zipContentsService: ZipContentsService,
    @InjectQueue(ZIP_QUEUE) private readonly queue: Queue<ZipJobData>,
  ) {}

  /** Checks everything now, and leaves the zip to a job. */
  async create(userId: string, nodeIds: string[]): Promise<Download> {
    const nodes = await this.requireNodes(userId, nodeIds);
    const download = await this.dataSource.transaction(async (manager) => {
      await this.assertFewPending(manager, userId);

      return this.save(manager, userId, nodes);
    });

    await this.startJob(download.id);

    return download;
  }

  private requireNodes(userId: string, nodeIds: string[]): Promise<Node[]> {
    return this.dataSource.transaction('REPEATABLE READ', async (manager) => {
      const nodes = await this.nodeAccessService.requireNodes(
        manager,
        userId,
        nodeIds,
        NodeRole.Viewer,
      );
      await this.zipContentsService.find(manager, nodeIds);

      return nodes;
    });
  }

  private async startJob(downloadId: string): Promise<void> {
    try {
      await this.queue.add(
        ZIP_JOB,
        { downloadId },
        {
          attempts: ZIP_ATTEMPTS,
          backoff: { type: 'fixed', delay: ZIP_RETRY_DELAY_MILLISECONDS },
        },
      );
    } catch (error) {
      // Nobody would ever build it.
      await this.dataSource.manager.delete(Download, { id: downloadId });

      throw error;
    }
  }

  /** Keeps one user from filling the queue. Their requests take turns. */
  private async assertFewPending(
    manager: EntityManager,
    userId: string,
  ): Promise<void> {
    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended('downloads:' || $1, 0))`,
      [userId],
    );

    const pendingCount = await manager.countBy(Download, {
      userId,
      status: DownloadStatus.Pending,
    });

    if (pendingCount >= MAX_PENDING_ZIPS_PER_USER) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooManyDownloads,
        'Wait until your other zips are ready.',
      );
    }
  }

  private save(
    manager: EntityManager,
    userId: string,
    nodes: Node[],
  ): Promise<Download> {
    const [firstNode] = nodes;
    const name = nodes.length === 1 && firstNode ? firstNode.name : 'Files';

    return manager.save(
      manager.create(Download, {
        userId,
        nodeIds: nodes.map(({ id }) => id),
        fileName: `${name}.zip`,
        expiresAt: new Date(
          Date.now() + ZIP_LIFETIME_HOURS * HOUR_IN_MILLISECONDS,
        ),
      }),
    );
  }
}
