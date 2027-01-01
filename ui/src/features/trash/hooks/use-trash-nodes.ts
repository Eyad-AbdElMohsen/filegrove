import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';
import { TRASH_CHANGE_KEY } from '../constants.js';

/** Hides own items from everyone, until they are restored. */
export function useTrashNodes(): UseMutationResult<unknown, Error, string[]> {
  return useNodeChange(
    (drive, nodeIds: string[]) => drive.nodes.trash(nodeIds),
    TRASH_CHANGE_KEY,
  );
}
