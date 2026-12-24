import type { AuditEventPage } from '../types/audit-event-page.type.js';
import { AuditEventResponseDto } from './audit-event-response.dto.js';

export class AuditEventPageResponseDto {
  items: AuditEventResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({
    events,
    nextCursor,
  }: AuditEventPage): AuditEventPageResponseDto {
    return {
      items: events.map((event) => AuditEventResponseDto.fromRow(event)),
      nextCursor,
    };
  }
}
