import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads what anyone with the link of an item may do. */
export function useLinkAccess(
  nodeId: string,
): UseQueryResult<Schemas['LinkAccessResponseDto']> {
  const { api } = useFilegrove();

  return useQuery({
    queryKey: SHARING_QUERY_KEYS.linkAccess(nodeId),
    queryFn: async ({ signal }) =>
      getData(
        await api.GET('/v1/nodes/{nodeId}/link-access', {
          params: { path: { nodeId } },
          signal,
        }),
      ),
  });
}
