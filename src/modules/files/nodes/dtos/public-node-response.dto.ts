import type { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';

/** What people without an account see. No users and no folders above. */
export class PublicNodeResponseDto {
  id: string;

  type: NodeType;

  name: string;

  /** Null for folders. */
  sizeBytes: number | null;

  /** What the uploader said, or null for folders. */
  mimeType: string | null;

  updatedAt: Date;

  static fromNode(node: Node): PublicNodeResponseDto {
    return {
      id: node.id,
      type: node.type,
      name: node.name,
      sizeBytes: node.sizeBytes,
      mimeType: node.mimeType,
      updatedAt: node.updatedAt,
    };
  }
}
