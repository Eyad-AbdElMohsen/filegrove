import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Deletes items in the trash for good. */
export function useDeleteNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange((drive, nodeIds: string[]) =>
    drive.nodes.delete(nodeIds),
  );
}
