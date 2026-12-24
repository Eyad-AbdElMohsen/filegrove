import { isUUID } from 'class-validator';
import { createInvalidCursorException } from '../../../../common/utilities/create-invalid-cursor-exception.utility.js';
import { decodeCursor } from '../../../../common/utilities/decode-cursor.utility.js';
import type { NamePosition } from '../types/name-position.type.js';

export function decodeNameCursor(cursor: string): NamePosition {
  const [name = '', id = ''] = decodeCursor(cursor, 2);

  if (!isUUID(id)) {
    throw createInvalidCursorException();
  }

  return { name, id };
}
