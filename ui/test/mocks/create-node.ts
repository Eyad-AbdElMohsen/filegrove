import type { Schemas } from '../../src/api/types/api-client.type.js';

let createdCount = 0;

/** A folder of the signed-in user. Pass what matters for the test. */
export function createFolder(
  values: Partial<Schemas['NodeViewResponseDto']> = {},
): Schemas['NodeViewResponseDto'] {
  createdCount += 1;

  return {
    id: `node-${String(createdCount)}`,
    parentId: null,
    ownerId: 'mona',
    ownerName: 'Mona',
    type: 'folder',
    name: `Folder ${String(createdCount)}`,
    contentId: null,
    sizeBytes: null,
    mimeType: null,
    trashedAt: null,
    createdAt: '2026-01-05T10:00:00.000Z',
    updatedAt: '2026-01-05T10:00:00.000Z',
    role: 'owner',
    ownRole: 'owner',
    isStarred: false,
    isInOwnDrive: true,
    canMove: true,
    isInTrash: false,
    ...values,
  };
}

export function createFile(
  values: Partial<Schemas['NodeViewResponseDto']> = {},
): Schemas['NodeViewResponseDto'] {
  return createFolder({
    type: 'file',
    contentId: 'file-1',
    sizeBytes: 1536,
    mimeType: 'application/pdf',
    ...values,
  });
}
