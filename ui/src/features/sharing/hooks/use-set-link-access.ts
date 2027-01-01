import type { ShareInput } from '@filegrove/sdk';
import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';

/** Turns the link of an item on, or off with null. */
export function useSetLinkAccess(
  nodeId: string,
): UseMutationResult<unknown, Error, ShareInput['role'] | null> {
  return useNodeChange((drive, role: ShareInput['role'] | null) =>
    drive.links.setAccess(nodeId, role),
  );
}
