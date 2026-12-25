import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Sends items of others back from the own drive to theirs. */
export function useRemoveNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange((drive, nodeIds: string[]) =>
    drive.nodes.remove(nodeIds),
  );
}
