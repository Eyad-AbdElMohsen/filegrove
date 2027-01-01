import type { NodeView } from '@filegrove/sdk';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useDrive } from '../../../shared/hooks/use-drive.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { DRIVE_QUERY_KEYS } from '../../items/index.js';

/**
 * How many items are right inside a folder. Core does not say, so this counts
 * its first page, which is why a large folder reads "100+".
 */
export function useItemCount({ id, type }: NodeView): string | undefined {
  const drive = useDrive();
  const { messages } = useFilegrove();
  const { data: page } = useQuery({
    queryKey: DRIVE_QUERY_KEYS.folderCount(id),
    queryFn:
      type === 'folder'
        ? ({ signal }) => drive.nodes.list({ parentId: id, signal })
        : skipToken,
  });

  if (!page) {
    return undefined;
  }

  const count = messages.itemCount(page.items.length);

  return page.nextCursor ? `${count}+` : count;
}
