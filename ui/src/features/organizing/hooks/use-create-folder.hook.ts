import type { NewFolder } from '@filegrove/sdk';
import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useCreateFolder(): UseMutationResult<
  unknown,
  Error,
  NewFolder
> {
  return useNodeChange((drive, folder: NewFolder) =>
    drive.folders.create(folder),
  );
}
