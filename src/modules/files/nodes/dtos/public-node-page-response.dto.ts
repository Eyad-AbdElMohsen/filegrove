import type { NodePage } from '../types/node-page.type.js';
import { PublicNodeResponseDto } from './public-node-response.dto.js';

export class PublicNodePageResponseDto {
  items: PublicNodeResponseDto[];

  /** Send it as `cursor` to get the next page. Null on the last page. */
  nextCursor: string | null;

  static fromPage({ nodes, nextCursor }: NodePage): PublicNodePageResponseDto {
    return {
      items: nodes.map((node) => PublicNodeResponseDto.fromNode(node)),
      nextCursor,
    };
  }
}
