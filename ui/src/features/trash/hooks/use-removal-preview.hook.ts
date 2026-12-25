import type { RemovalPreview } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';

/** Counts what a removal would affect, always from the start. */
export function useRemovalPreview(
  nodeIds: string[],
): UseQueryResult<RemovalPreview> {
  const drive = useDrive();

  return useQuery({
    queryKey: ['removal-preview', nodeIds],
    queryFn: ({ signal }) => drive.nodes.previewRemoval(nodeIds, { signal }),
    gcTime: 0,
    staleTime: 0,
  });
}
