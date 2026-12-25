import type { NodeView } from '../types/node-view.type.js';
import { NodeViewResponseDto } from './node-view-response.dto.js';

export class NodeViewListResponseDto {
  items: NodeViewResponseDto[];

  static fromViews(views: NodeView[]): NodeViewListResponseDto {
    return { items: views.map((view) => NodeViewResponseDto.fromView(view)) };
  }
}
