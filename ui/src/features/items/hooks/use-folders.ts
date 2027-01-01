import type { NodeView } from '@filegrove/sdk';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import type { FilegroveLocation } from '../../../shared/types.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { useLocationNodes } from './use-location-nodes.js';

type Folders = {
  canHaveMore: boolean;

  /** Undefined until they are loaded, and after the user has lost access. */
  folders: NodeView[] | undefined;
  list: UseInfiniteQueryResult<NodeView[]>;
};

/** Loads the folders in a place, without the files beside them. */
export function useFolders(location: FilegroveLocation): Folders {
  const list = useLocationNodes(location);
  const nodes = isAccessLost(list.error) ? undefined : list.data;
  const isListedByTime =
    location.folderId === undefined && location.section === 'sharedWithMe';

  return {
    // Core lists folders first, so after a file there are no more of them. Only
    // what others share is listed by time.
    canHaveMore:
      list.hasNextPage && (isListedByTime || nodes?.at(-1)?.type === 'folder'),
    folders: nodes?.filter(({ type }) => type === 'folder'),
    list,
  };
}
