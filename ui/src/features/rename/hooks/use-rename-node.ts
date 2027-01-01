import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';

export function useRenameNode(
  nodeId: string,
): UseMutationResult<unknown, Error, string> {
  return useNodeChange((drive, name: string) =>
    drive.nodes.rename(nodeId, name),
  );
}
