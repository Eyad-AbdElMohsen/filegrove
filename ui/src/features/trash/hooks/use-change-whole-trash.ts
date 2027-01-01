import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';
import { changeWholeTrash } from '../services/change-whole-trash.js';

type TrashChange = 'delete' | 'restore';

/** Empties the trash, or brings everything in it back. */
export function useChangeWholeTrash(): UseMutationResult<
  unknown,
  Error,
  TrashChange
> {
  return useNodeChange((drive, action: TrashChange) =>
    changeWholeTrash(drive, action),
  );
}
