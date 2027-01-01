import type { NodeView } from '@filegrove/sdk';
import type { Key, Selection } from 'react-aria-components';
import { useLatestCallback } from '../../../shared/hooks/use-latest-callback.js';
import type { NodeAction } from '../../../shared/types.js';

type OpenItemOptions = {
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onSelect: (selection: Selection) => void;
  selectedIds: ReadonlySet<Key>;
};

/**
 * Opens an item. A double click also selects, and after the preview that would
 * still hide the buttons that add new items.
 */
export function useOpenItem({
  onAction,
  onSelect,
  selectedIds,
}: OpenItemOptions): (node: NodeView) => void {
  return useLatestCallback((node: NodeView): void => {
    if (node.type === 'file' && selectedIds.size === 1) {
      onSelect(new Set());
    }

    onAction('open', [node]);
  });
}
