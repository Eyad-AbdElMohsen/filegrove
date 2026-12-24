import { HttpStatus, Injectable } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ErrorCode } from '../../../../common/enums/error-code.enum.js';
import { AppException } from '../../../../common/exceptions/app.exception.js';
import { MAX_ITEMS_PER_ZIP } from '../constants/download.constant.js';
import { ZipItemsQuery } from '../queries/zip-items.query.js';
import type { ZipItem } from '../types/zip-item.type.js';

@Injectable()
export class ZipContentsService {
  constructor(private readonly zipItemsQuery: ZipItemsQuery) {}

  /** Whoever sees a folder sees everything inside, so the caller checks once. */
  async find(manager: EntityManager, nodeIds: string[]): Promise<ZipItem[]> {
    const items = await this.zipItemsQuery.execute(
      manager,
      nodeIds,
      MAX_ITEMS_PER_ZIP + 1,
    );

    if (items.length > MAX_ITEMS_PER_ZIP) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.TooManyItems,
        `A zip can hold ${String(MAX_ITEMS_PER_ZIP)} items at most.`,
      );
    }

    return items;
  }
}
