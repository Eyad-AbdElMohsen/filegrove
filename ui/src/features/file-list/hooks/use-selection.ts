import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';
import type { Key, Selection } from 'react-aria-components';

export type NodeSelection = {
  selectedIds: ReadonlySet<Key>;
  selectedNodes: NodeView[];
  select: (selection: Selection) => void;
};

/** Remembers which of these items are selected. */
export function useSelection(nodes: NodeView[]): NodeSelection {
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
