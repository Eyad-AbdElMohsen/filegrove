import type { LinkAccess } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../connection/hooks/use-drive.hook.js';
import { SHARING_QUERY_KEYS } from '../constants/sharing-query-keys.constant.js';

/** Loads what anyone with the link of an item may do. */
export function useLinkAccess(nodeId: string): UseQueryResult<LinkAccess> {
  const drive = useDrive();

  return useQuery({
    queryKey: SHARING_QUERY_KEYS.linkAccess(nodeId),
    queryFn: ({ signal }) => drive.links.getAccess(nodeId, { signal }),
  });
}
