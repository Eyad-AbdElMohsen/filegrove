import type { NodePage } from '../types/node-page.type.js';
import { NodeResponseDto } from './node-response.dto.js';

export class NodePageResponseDto {
  items: NodeResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({ nodes, nextCursor }: NodePage): NodePageResponseDto {
    return {
      items: nodes.map((node) => NodeResponseDto.fromNode(node)),
      nextCursor,
    };
  }
}
