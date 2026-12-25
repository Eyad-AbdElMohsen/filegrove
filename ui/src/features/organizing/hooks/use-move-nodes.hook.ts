import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { NodeMove } from '../types/node-move.type.js';

export function useMoveNodes(): UseMutationResult<unknown, Error, NodeMove> {
  return useNodeChange((drive, { destinationId, nodeIds }: NodeMove) =>
    drive.nodes.move(nodeIds, { to: destinationId }),
  );
}
