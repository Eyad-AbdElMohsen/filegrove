import { ApiProperty } from '@nestjs/swagger';
import { AuditAction } from '../enums/audit-action.enum.js';
import type { AuditEventRow } from '../types/audit-event-row.type.js';
import type { AuditMetadata } from '../types/audit-metadata.type.js';

export class AuditEventResponseDto {
  id: string;

  @ApiProperty({ enum: AuditAction })
  action: AuditAction;

  /** The user's id in your app. Null when a job or your backend did it. */
  actorId: string | null;

  nodeIds: string[];

  /** Extra facts, such as the previous name. User ids are those of your app. */
  @ApiProperty({ type: 'object', additionalProperties: true })
  metadata: AuditMetadata;

  createdAt: Date;

  static fromRow(event: AuditEventRow): AuditEventResponseDto {
    return {
      id: event.id,
      action: event.action,
      actorId: event.actorExternalId,
      nodeIds: event.nodeIds,
      metadata: event.metadata,
      createdAt: event.createdAt,
    };
  }
}
