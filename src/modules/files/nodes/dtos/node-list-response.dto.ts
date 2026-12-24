import type { Node } from '../../data/entities/node.entity.js';
import { NodeResponseDto } from './node-response.dto.js';

export class NodeListResponseDto {
  items: NodeResponseDto[];

  static fromNodes(nodes: Node[]): NodeListResponseDto {
    return { items: nodes.map((node) => NodeResponseDto.fromNode(node)) };
  }
}
