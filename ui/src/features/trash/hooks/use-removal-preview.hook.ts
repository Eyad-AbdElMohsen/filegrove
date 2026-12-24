import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';

/** Counts what a removal would affect, always from the start. */
export function useRemovalPreview(
  nodeIds: string[],
): UseQueryResult<Schemas['RemovalPreviewResponseDto']> {
  const { api } = useFilegrove();

  return useQuery({
    queryKey: ['removal-preview', nodeIds],
    queryFn: async ({ signal }) =>
      getData(
        await api.POST('/v1/nodes/remove/preview', {
          body: { nodeIds },
          signal,
        }),
      ),
    gcTime: 0,
    staleTime: 0,
  });
}
