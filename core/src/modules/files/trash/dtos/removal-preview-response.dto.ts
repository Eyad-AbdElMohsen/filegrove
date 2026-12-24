import type { RemovalPreview } from '../types/removal-preview.type.js';

export class RemovalPreviewResponseDto {
  /** The chosen items and everything inside them, without items in trash. */
  itemCount: number;

  /** People whose access comes from this drive. They lose it. */
  affectedUserCount: number;

  static fromPreview(preview: RemovalPreview): RemovalPreviewResponseDto {
    return {
      itemCount: preview.itemCount,
      affectedUserCount: preview.affectedUserCount,
    };
  }
}
