import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';
import type { NodeGroup } from '../types/node-group.type.js';

export function useGroupNodes(): UseMutationResult<unknown, Error, NodeGroup> {
  return useNodeChange((drive, { name, nodeIds }: NodeGroup) =>
    drive.nodes.group(nodeIds, name),
  );
}
