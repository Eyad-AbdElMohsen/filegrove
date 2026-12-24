import { isUUID } from 'class-validator';
import { createInvalidCursorException } from '../../../../common/utilities/create-invalid-cursor-exception.utility.js';
import { decodeCursor } from '../../../../common/utilities/decode-cursor.utility.js';
import type { SharedNodePosition } from '../types/shared-node-position.type.js';

const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

export function decodeSharedNodeCursor(cursor: string): SharedNodePosition {
  const [timestamp = '', nodeId = ''] = decodeCursor(cursor, 2);
  const sharedAt = new Date(timestamp);

  if (
    !ISO_TIMESTAMP.test(timestamp) ||
    Number.isNaN(sharedAt.getTime()) ||
    !isUUID(nodeId)
  ) {
    throw createInvalidCursorException();
  }

  return { sharedAt, nodeId };
}
