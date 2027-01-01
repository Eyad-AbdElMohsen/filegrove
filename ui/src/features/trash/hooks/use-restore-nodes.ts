import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';
import { TRASH_CHANGE_KEY } from '../constants.js';

/** Puts own items back where they were. */
export function useRestoreNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange(
    (drive, nodeIds: string[]) => drive.nodes.restore(nodeIds),
    TRASH_CHANGE_KEY,
  );
}
