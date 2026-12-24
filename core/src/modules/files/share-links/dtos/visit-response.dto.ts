import { PublicNodeResponseDto } from '../../nodes/dtos/public-node-response.dto.js';
import { VISITOR_TOKEN_LIFETIME_SECONDS } from '../constants/share-link.constant.js';
import type { Visit } from '../types/visit.type.js';

export class VisitResponseDto {
  /** Send it as `Authorization: Bearer <token>` to browse the item. */
  visitorToken: string;

  expiresInSeconds: number;

  allowDownload: boolean;

  node: PublicNodeResponseDto;

  static fromVisit({ shareLink, node, visitorToken }: Visit): VisitResponseDto {
    return {
      visitorToken,
      expiresInSeconds: VISITOR_TOKEN_LIFETIME_SECONDS,
      allowDownload: shareLink.allowDownload,
      node: PublicNodeResponseDto.fromNode(node),
    };
  }
}
