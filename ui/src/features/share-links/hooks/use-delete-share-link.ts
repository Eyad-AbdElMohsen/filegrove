import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../items/index.js';

export function useDeleteShareLink(): UseMutationResult<
  unknown,
  Error,
  string
> {
  return useNodeChange((drive, shareLinkId: string) =>
    drive.links.delete(shareLinkId),
  );
}
