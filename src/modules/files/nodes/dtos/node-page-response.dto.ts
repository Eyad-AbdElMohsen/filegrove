import type { NodeViewPage } from '../types/node-view.type.js';
import { NodeViewResponseDto } from './node-view-response.dto.js';

export class NodePageResponseDto {
  items: NodeViewResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({ views, nextCursor }: NodeViewPage): NodePageResponseDto {
    return {
      items: views.map((view) => NodeViewResponseDto.fromView(view)),
      nextCursor,
    };
  }
}
