import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';

export type NodeMove = {
  /** Null is the top of the user's own drive. */
  destinationId: string | null;
  nodeIds: string[];
};

export function useMoveNodes(): UseMutationResult<unknown, Error, NodeMove> {
  return useNodeChange((drive, { destinationId, nodeIds }: NodeMove) =>
    drive.nodes.move(nodeIds, { to: destinationId }),
  );
}
