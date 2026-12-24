import { skipToken, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { getData } from '../../../api/utilities/get-data.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Loads an item with the folders above it. Loads nothing without an id. */
export function useNodeDetails(
  nodeId: string | undefined,
): UseQueryResult<Schemas['NodeDetailsResponseDto']> {
  const { api } = useFilegrove();

  return useQuery({
    queryKey: DRIVE_QUERY_KEYS.nodeDetails(nodeId ?? ''),
    queryFn:
      nodeId === undefined
        ? skipToken
        : async ({ signal }) =>
            getData(
              await api.GET('/v1/nodes/{nodeId}', {
                params: { path: { nodeId } },
                signal,
              }),
            ),
  });
}
