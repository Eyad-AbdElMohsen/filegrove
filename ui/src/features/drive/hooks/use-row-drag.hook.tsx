import { isTextDropItem, useDragAndDrop } from 'react-aria-components';
import type { DragAndDropHooks } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { DragPreview } from '../components/drag-preview.component.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import { getNodeActions } from '../utilities/get-node-actions.utility.js';
import { readDroppedIds } from '../utilities/read-dropped-ids.utility.js';

/** Lets the user drag rows, and drop them on the row of a folder. */
export function useRowDrag(
  nodes: Schemas['NodeViewResponseDto'][],
  { dragType, moveNodes }: NodeDrag,
  isDisabled: boolean,
): DragAndDropHooks {
  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled,
    getItems: (ids) => {
      const draggedNodes = nodes.filter(({ id }) => ids.has(id));
      const canMove = getNodeActions(draggedNodes).includes('move');

      // Without our type, no folder accepts the items.
      return draggedNodes.map(({ id, name }) => ({
        'text/plain': name,
        ...(canMove && { [dragType]: id }),
      }));
    },
    getAllowedDropOperations: () => ['move'],
    renderDragPreview: (items) => <DragPreview items={items} />,
    shouldAcceptItemDrop: ({ key }, types) => {
      const target = nodes.find(({ id }) => id === key);

      return (
        types.has(dragType) &&
        target?.type === 'folder' &&
        !target.isInTrash &&
        target.role !== 'viewer'
      );
    },
    onItemDrop: ({ items, target }) => {
      void readDroppedIds(items.filter(isTextDropItem), dragType).then(
        (nodeIds) => {
          moveNodes(nodeIds, String(target.key));
        },
      );
    },
  });

  return dragAndDropHooks;
}
