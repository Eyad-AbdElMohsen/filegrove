import { isTextDropItem, useDragAndDrop } from 'react-aria-components';
import type { DragAndDropHooks } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DragPreview } from '../components/drag-preview.component.js';
import { ITEM_DRAG_TYPE } from '../constants/item-drag-type.constant.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import { getNodeActions } from '../utilities/get-node-actions.utility.js';
import { readDroppedIds } from '../utilities/read-dropped-ids.utility.js';

/**
 * Lets the user drag rows, and drop them on the row of a folder. Files from the
 * computer can be dropped there too, or anywhere else to add them to this place.
 */
export function useRowDrag(
  nodes: Schemas['NodeViewResponseDto'][],
  { addDroppedFiles, dragType, moveNodes, openFolderId }: NodeDrag,
  isDisabled: boolean,
): DragAndDropHooks {
  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled,
    getItems: (ids) => {
      const draggedNodes = nodes.filter(({ id }) => ids.has(id));
      const canMove = getNodeActions(draggedNodes).includes('move');

      // Without the type of this view, no folder accepts the items.
      return draggedNodes.map(({ id, name }) => ({
        'text/plain': name,
        [ITEM_DRAG_TYPE]: id,
        ...(canMove && { [dragType]: id }),
      }));
    },
    getAllowedDropOperations: () => ['move'],
    // Files allow every operation. They stay where they are on the computer.
    getDropOperation: (_target, _types, allowedOperations) =>
      allowedOperations.includes('copy') ? 'copy' : 'move',
    renderDragPreview: (items) => <DragPreview items={items} />,
    shouldAcceptItemDrop: ({ key }, types) => {
      const target = nodes.find(({ id }) => id === key);

      return (
        // Browsers do not always say that a drag has files.
        (types.has(dragType) || !types.has(ITEM_DRAG_TYPE)) &&
        target?.type === 'folder' &&
        !target.isInTrash &&
        target.role !== 'viewer'
      );
    },
    onItemDrop: ({ items, target }) => {
      const folderId = String(target.key);
      addDroppedFiles(items, folderId);
      void readDroppedIds(items.filter(isTextDropItem), dragType).then(
        (nodeIds) => {
          moveNodes(nodeIds, folderId);
        },
      );
    },
    onRootDrop:
      openFolderId === undefined
        ? undefined
        : ({ items }) => {
            addDroppedFiles(items, openFolderId);
          },
  });

  return dragAndDropHooks;
}
