import type { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';

export class NodeResponseDto {
  id: string;

  /** Null at the drive root. */
  parentId: string | null;

  ownerId: string;

  type: NodeType;

  name: string;

  createdAt: Date;

  updatedAt: Date;

  static fromNode(node: Node): NodeResponseDto {
    return {
      id: node.id,
      parentId: node.parentId,
      ownerId: node.ownerId,
      type: node.type,
      name: node.name,
      createdAt: node.createdAt,
      updatedAt: node.updatedAt,
    };
  }
}
