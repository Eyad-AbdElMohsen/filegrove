import type { DropItem } from 'react-aria-components';

/** Lets the rows and breadcrumbs of one view take part in the same drag. */
export interface NodeDrag {
  /** Marks the items of this view, so other drives do not accept them. */
  dragType: string;

  /**
   * The folder on screen. Null at the top of the drive, and undefined where
   * nothing can be added.
   */
  openFolderId: string | null | undefined;

  /** Uploads files and folders of the computer. Ignores everything else. */
  addDroppedFiles: (items: DropItem[], folderId: string | null) => void;

  /** Does nothing without ids. */
  moveNodes: (nodeIds: string[], destinationId: string | null) => void;
}
