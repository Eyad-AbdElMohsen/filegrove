import type { NodeDetails } from '@filegrove/sdk';
import { skipToken, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { DRIVE_QUERY_KEYS } from '../constants/drive-query-keys.constant.js';

/** Loads an item with the folders above it. Loads nothing without an id. */
export function useNodeDetails(
  nodeId: string | undefined,
): UseQueryResult<NodeDetails> {
  const drive = useDrive();

  return useQuery({
    queryKey: DRIVE_QUERY_KEYS.nodeDetails(nodeId ?? ''),
    queryFn:
      nodeId === undefined
        ? skipToken
        : ({ signal }) => drive.nodes.get(nodeId, { signal }),
  });
}
