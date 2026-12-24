import { NodeResponseDto } from '../../nodes/dtos/node-response.dto.js';
import type { StoredFile } from '../types/stored-file.type.js';

export class StoredFileResponseDto {
  file: NodeResponseDto;

  /** Null at the drive root, and when you may not see the folder. */
  folderName: string | null;

  /** False when the file is inside a folder of someone else. */
  isInOwnDrive: boolean;

  /** True when the file or a folder above it is in trash. */
  isInTrash: boolean;

  static fromFile(storedFile: StoredFile): StoredFileResponseDto {
    return {
      file: NodeResponseDto.fromNode(storedFile.node),
      folderName: storedFile.folderName,
      isInOwnDrive: storedFile.isInOwnDrive,
      isInTrash: storedFile.isInTrash,
    };
  }
}
