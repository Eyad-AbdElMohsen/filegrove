import type { NodeView } from '@filegrove/sdk';
import type { NodeKind } from '../types/node-kind.type.js';

const FILE_KINDS: [pattern: RegExp, kind: NodeKind][] = [
  [/^image\//, 'image'],
  [/^video\//, 'video'],
  [/^audio\//, 'audio'],
  [/^text\/|\/pdf$|document|msword/, 'document'],
  [/zip|compressed|x-tar/, 'archive'],
];

export function getNodeKind({
  mimeType,
  type,
}: Pick<NodeView, 'mimeType' | 'type'>): NodeKind {
  if (type === 'folder') {
    return 'folder';
  }

  const match = FILE_KINDS.find(([pattern]) => pattern.test(mimeType ?? ''));

  return match?.[1] ?? 'other';
}
