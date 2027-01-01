import { useConnection } from '../../../shared/hooks/use-connection.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import { useMoveNodes } from '../../move/index.js';
import { useAddDroppedFiles } from '../../uploads/index.js';

type PlaceDragOptions = {
  canAddItems: boolean;
  location: FilegroveLocation;
  onChange: (change: Promise<unknown>) => void;
};

/** What a drag can do in the open place: move items, and add files. */
export function usePlaceDrag({
  canAddItems,
  location,
  onChange,
}: PlaceDragOptions): NodeDrag {
  const moveNodes = useMoveNodes();
  const addDroppedFiles = useAddDroppedFiles();

  return {
    // The sidebar and the list take part in the same drag. Browsers change types
    // to lower case.
    dragType: `filegrove-${String(useConnection().id)}`.toLowerCase(),
    moveNodes: (nodeIds, destinationId) => {
      if (nodeIds.length > 0) {
        onChange(moveNodes.mutateAsync({ nodeIds, destinationId }));
      }
    },
    openFolderId: canAddItems ? (location.folderId ?? null) : undefined,
    addDroppedFiles: (items, folderId) => {
      onChange(addDroppedFiles(items, folderId));
    },
  };
}
