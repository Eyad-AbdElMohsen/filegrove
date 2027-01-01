import type { NodeView } from '@filegrove/sdk';

/** Whether the items would really move, and not into one of themselves. */
export function canPasteInto(
  /** Null is the top of the own drive. */
  folderId: string | null,
  cutNodes: NodeView[],
): boolean {
  return (
    cutNodes.some((node) => !isAlreadyIn(folderId, node)) &&
    cutNodes.every(({ id }) => id !== folderId)
  );
}

/** Shared items hide a folder that the user may not see, and say null too. */
function isAlreadyIn(
  folderId: string | null,
  { isInOwnDrive, parentId }: NodeView,
): boolean {
  return parentId === folderId && (folderId !== null || isInOwnDrive);
}
