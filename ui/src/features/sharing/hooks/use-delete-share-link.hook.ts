import type { UseMutationResult } from '@tanstack/react-query';
import { useNodeChange } from '../../drive/hooks/use-node-change.hook.js';

export function useDeleteShareLink(): UseMutationResult<
  unknown,
  Error,
  string
> {
  return useNodeChange((drive, shareLinkId: string) =>
    drive.links.delete(shareLinkId),
  );
}
