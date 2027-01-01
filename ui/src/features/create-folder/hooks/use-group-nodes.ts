import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';

/** Items of one folder that go into a new folder. */
export type NodeGroup = {
  name: string;
  nodeIds: string[];
};

export function useGroupNodes(): UseMutationResult<unknown, Error, NodeGroup> {
  return useNodeChange((drive, { name, nodeIds }: NodeGroup) =>
    drive.nodes.group(nodeIds, name),
  );
}
