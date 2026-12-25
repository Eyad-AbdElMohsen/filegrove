import type { ReactElement } from 'react';
import { isAccessLost } from '../../../common/utilities/is-access-lost.utility.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import type { FilegroveLocation } from '../../../types/filegrove-location.type.js';
import { useLocationNodes } from '../hooks/use-location-nodes.hook.js';

/** Tells how a search went. The focus stays in the search box meanwhile. */
export function SearchStatus({
  location,
}: {
  location: FilegroveLocation;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: nodes, error } = useLocationNodes(location);

  if (!nodes || isAccessLost(error)) {
    return null;
  }

  return (
    <p>
      {nodes.length === 0
        ? messages.emptySearch
        : messages.itemsShown(nodes.length)}
    </p>
  );
}
