import { isUUID } from 'class-validator';
import { createInvalidCursorException } from '../../../../common/utilities/create-invalid-cursor-exception.utility.js';
import { decodeCursor } from '../../../../common/utilities/decode-cursor.utility.js';

/** Returns the id of the last user on the previous page. */
export function decodeMemberCursor(cursor: string): string {
  const [userId = ''] = decodeCursor(cursor, 1);

  if (!isUUID(userId)) {
    throw createInvalidCursorException();
  }

  return userId;
}
