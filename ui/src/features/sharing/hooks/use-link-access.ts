import type { LinkAccess } from '@filegrove/sdk';
import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { SHARING_QUERY_KEYS } from '../constants.js';

/** Loads what anyone with the link of an item may do. */
export function useLinkAccess(nodeId: string): UseQueryResult<LinkAccess> {
  const drive = useDrive();

  return useQuery({
    queryKey: SHARING_QUERY_KEYS.linkAccess(nodeId),
    queryFn: ({ signal }) => drive.links.getAccess(nodeId, { signal }),
  });
}
