import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

/** Gives up the role that someone else gave on an item. */
export function useLeaveNode(): UseMutationResult<unknown, Error, string> {
  return useNodeChange(async (drive, nodeId: string) => {
    const { userId } = await drive.getSession();

    return drive.nodes.unshare(nodeId, { userId });
  });
}
