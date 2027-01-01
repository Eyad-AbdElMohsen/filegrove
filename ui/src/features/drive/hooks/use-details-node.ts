import type { NodeView } from '@filegrove/sdk';
import { useState } from 'react';

export type DetailsNode = {
  node: NodeView | undefined;
  open: (node: NodeView) => void;
  close: () => void;
};

/**
 * Which item the drawer is about. While it is open, it follows the selection of
 * a single item, so the user can click through the list.
 */
export function useDetailsNode(
  nodes: NodeView[] | undefined,
  selectedNodes: NodeView[],
): DetailsNode {
  const [nodeId, setNodeId] = useState<string | null>(null);
  const [selected] = selectedNodes;

  if (nodeId !== null && selectedNodes.length === 1 && selected) {
    if (selected.id !== nodeId) {
      setNodeId(selected.id);
    }
  }

  return {
    node: nodes?.find(({ id }) => id === nodeId),
    open: (node) => {
      setNodeId(node.id);
    },
    close: () => {
      setNodeId(null);
    },
  };
}
