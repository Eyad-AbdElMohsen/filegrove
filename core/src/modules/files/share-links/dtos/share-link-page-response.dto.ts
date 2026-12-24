import type { ShareLinkPage } from '../types/share-link-page.type.js';
import { ShareLinkResponseDto } from './share-link-response.dto.js';

export class ShareLinkPageResponseDto {
  items: ShareLinkResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({
    shareLinks,
    nextCursor,
  }: ShareLinkPage): ShareLinkPageResponseDto {
    return {
      items: shareLinks.map((details) =>
        ShareLinkResponseDto.fromDetails(details),
      ),
      nextCursor,
    };
  }
}
