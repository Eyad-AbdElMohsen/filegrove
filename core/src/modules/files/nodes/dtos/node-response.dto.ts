import type { Node } from '../../data/entities/node.entity.js';
import { NodeType } from '../../data/enums/node-type.enum.js';

export class NodeResponseDto {
  id: string;

  /** Null at the drive root, and when you may not see the folder. */
  parentId: string | null;

  type: NodeType;

  name: string;

  /**
   * Changes when the content is replaced. Null for folders. Keep `id` to find
   * the file again.
   */
  contentId: string | null;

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
      type: node.type,
      name: node.name,
      contentId: node.fileId,
      sizeBytes: node.sizeBytes,
      mimeType: node.mimeType,
      trashedAt: node.trashedAt,
      createdAt: node.createdAt,
      updatedAt: node.updatedAt,
    };
  }
}
