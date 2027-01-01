import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { FilegroveLocation } from '../../../shared/types.js';
import { isAccessLost } from '../../../shared/utils/is-access-lost.js';
import { useLocationNodes } from '../../items/index.js';

type SearchStatusProps = {
  location: FilegroveLocation;
};

/** Tells how a search went. The focus stays in the search box meanwhile. */
export function SearchStatus({
  location,
}: SearchStatusProps): ReactElement | null {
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
