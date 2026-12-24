import { ApiProperty } from '@nestjs/swagger';
import { AuditAction } from '../enums/audit-action.enum.js';
import type { AuditEventRow } from '../types/audit-event-row.type.js';
import type { AuditMetadata } from '../types/audit-metadata.type.js';

export class AuditEventResponseDto {
  id: string;

  @ApiProperty({ enum: AuditAction })
  action: AuditAction;

  /** The user's id in your app. Null when a job or your backend did it. */
  actorExternalId: string | null;

  nodeIds: string[];

  /** Extra facts, such as the previous name. */
  @ApiProperty({ type: 'object', additionalProperties: true })
  metadata: AuditMetadata;

  createdAt: Date;

  static fromRow(event: AuditEventRow): AuditEventResponseDto {
    return {
      id: event.id,
      action: event.action,
      actorExternalId: event.actorExternalId,
      nodeIds: event.nodeIds,
      metadata: event.metadata,
      createdAt: event.createdAt,
    };
  }
}
