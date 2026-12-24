import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { decodeTimeCursor } from '../../../../common/utilities/decode-time-cursor.utility.js';
import { encodeCursor } from '../../../../common/utilities/encode-cursor.utility.js';
import type { AuditEventsQueryDto } from '../dtos/audit-events-query.dto.js';
import { AuditEventPageQuery } from '../queries/audit-event-page.query.js';
import type { AuditEventPage } from '../types/audit-event-page.type.js';

@Injectable()
export class ListAuditEventsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly auditEventPageQuery: AuditEventPageQuery,
  ) {}

  async list({
    nodeId,
    cursor,
    limit,
  }: AuditEventsQueryDto): Promise<AuditEventPage> {
    const rows = await this.auditEventPageQuery.execute(
      this.dataSource.manager,
      {
        nodeId,
        after: cursor ? decodeTimeCursor(cursor) : undefined,
        limit: limit + 1,
      },
    );
    const events = rows.slice(0, limit);
    const lastEvent = events.at(-1);

    return {
      events,
      nextCursor:
        rows.length > limit && lastEvent
          ? encodeCursor([lastEvent.createdAt.toISOString(), lastEvent.id])
          : null,
    };
  }
}
