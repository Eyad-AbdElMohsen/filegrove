/** Lets the rows and breadcrumbs of one view take part in the same drag. */
export interface NodeDrag {
  /** Marks the items of this view, so other drives do not accept them. */
  dragType: string;

  moveNodes: (nodeIds: string[], destinationId: string | null) => void;
}
