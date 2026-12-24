import type { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';

export class NodeResponseDto {
  id: string;

  /** Null at the drive root, and when you may not see the folder. */
  parentId: string | null;

  ownerId: string;

  type: NodeType;

  name: string;

  /** Names the content, so a new one means new content. Null for folders. */
  fileId: string | null;

  /** Null for folders. */
  sizeBytes: number | null;

  /** What the uploader said, or null for folders. */
  mimeType: string | null;

  /** Set when this item itself was moved to trash. */
  trashedAt: Date | null;

  createdAt: Date;

  updatedAt: Date;

  static fromNode(node: Node): NodeResponseDto {
    return {
      id: node.id,
      parentId: node.parentId,
      ownerId: node.ownerId,
      type: node.type,
      name: node.name,
      fileId: node.fileId,
      sizeBytes: node.sizeBytes,
      mimeType: node.mimeType,
      trashedAt: node.trashedAt,
      createdAt: node.createdAt,
      updatedAt: node.updatedAt,
    };
  }
}
