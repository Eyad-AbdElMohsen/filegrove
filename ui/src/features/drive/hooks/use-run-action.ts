import type { NodeView } from '@filegrove/sdk';
import type { NodeAction } from '../../../shared/types.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { useStarChange } from '../../star/index.js';
import { useRestoreNodes, useTrashNodes } from '../../trash/index.js';
import type { OpenDialog } from '../types.js';

type RunActionOptions = {
  onAsk: (dialog: OpenDialog) => void;
  onChange: (change: Promise<unknown>) => void;
  onDownload: DownloadNodes;
  onOpen: (node: NodeView) => void;
};

/** Returns a function that does what the user chose, or asks for more first. */
export function useRunAction({
  onAsk,
  onChange,
  onDownload,
  onOpen,
}: RunActionOptions): (action: NodeAction, nodes: NodeView[]) => void {
  const changeStar = useStarChange();
  const trashNodes = useTrashNodes();
  const restoreNodes = useRestoreNodes();

  return (action, nodes) => {
    const [firstNode] = nodes;
    const nodeIds = nodes.map(({ id }) => id);

    if (!firstNode) {
      return;
    }

    switch (action) {
      case 'open':
        onOpen(firstNode);
        break;

      case 'download':
        onChange(onDownload(nodes));
        break;

      case 'star':
      case 'unstar':
        onChange(
          changeStar({ isStarred: action === 'star', nodeId: firstNode.id }),
        );
        break;

      case 'trash':
        onChange(trashNodes.mutateAsync(nodeIds));
        break;

      case 'restore':
        onChange(restoreNodes.mutateAsync(nodeIds));
        break;

      default:
        onAsk({ action, nodes });
        break;
    }
  };
}
