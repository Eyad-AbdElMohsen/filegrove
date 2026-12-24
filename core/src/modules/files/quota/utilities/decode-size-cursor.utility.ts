import { isUUID } from 'class-validator';
import { createInvalidCursorException } from '../../../../common/utilities/create-invalid-cursor-exception.utility.js';
import { decodeCursor } from '../../../../common/utilities/decode-cursor.utility.js';
import type { SizePosition } from '../types/size-position.type.js';

const DIGITS = /^\d+$/;

export function decodeSizeCursor(cursor: string): SizePosition {
  const [size = '', nodeId = ''] = decodeCursor(cursor, 2);
  const sizeBytes = Number(size);

  if (
    !DIGITS.test(size) ||
    !Number.isSafeInteger(sizeBytes) ||
    !isUUID(nodeId)
  ) {
    throw createInvalidCursorException();
  }

  return { sizeBytes, nodeId };
}
