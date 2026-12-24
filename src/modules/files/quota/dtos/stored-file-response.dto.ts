import { NodeViewResponseDto } from '../../nodes/dtos/node-view-response.dto.js';
import type { StoredFile } from '../types/stored-file.type.js';

export class StoredFileResponseDto {
  file: NodeViewResponseDto;

  /** Null at the drive root, and when you may not see the folder. */
  folderName: string | null;

  static fromFile({ view, folderName }: StoredFile): StoredFileResponseDto {
    return { file: NodeViewResponseDto.fromView(view), folderName };
  }
}
