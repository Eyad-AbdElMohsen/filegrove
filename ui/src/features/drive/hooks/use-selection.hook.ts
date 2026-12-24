import { useState } from 'react';
import type { Key } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import type { NodeSelection } from '../types/node-selection.type.js';

/** Remembers which of these items are selected. */
export function useSelection(
  nodes: Schemas['NodeViewResponseDto'][],
): NodeSelection {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<Key>>(new Set());
  const selectedNodes = nodes.filter(({ id }) => selectedIds.has(id));

  // An item that is gone must not come back selected.
  if (selectedNodes.length < selectedIds.size) {
    setSelectedIds(new Set(selectedNodes.map(({ id }) => id)));
  }

  return {
    selectedIds,
    selectedNodes,
    select: (selection) => {
      // Everything means everything that is loaded. Other selections stay as
      // they are, because React Aria keeps the start of a range in them.
      setSelectedIds(
        selection === 'all' ? new Set(nodes.map(({ id }) => id)) : selection,
      );
    },
  };
}
