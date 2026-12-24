import { decodeCursor } from '../../../../common/utilities/decode-cursor.utility.js';
import { createInvalidCursorException } from '../../../../common/utilities/create-invalid-cursor-exception.utility.js';
import { NodeType } from '../../data/enums/node-type.enum.js';
import type { NamedNode } from '../../data/types/named-node.type.js';

export function decodeNodeCursor(cursor: string): NamedNode {
  const [type, name = ''] = decodeCursor(cursor, 2);

  if (type !== NodeType.Folder && type !== NodeType.File) {
    throw createInvalidCursorException();
  }

  return { type, name };
}
