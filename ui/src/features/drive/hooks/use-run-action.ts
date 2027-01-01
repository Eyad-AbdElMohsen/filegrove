import type { NodeView } from '@filegrove/sdk';
import type { NodeAction } from '../../../shared/types.js';
import { useClipboard } from '../../clipboard/index.js';
import type { DownloadNodes } from '../../downloads/index.js';
import { useStarChange } from '../../star/index.js';
import { useRestoreNodes } from '../../trash/index.js';
import type { OpenDialog } from '../types.js';

type RunActionOptions = {
  onAsk: (dialog: OpenDialog) => void;
  onChange: (change: Promise<unknown>) => void;
  onCopyLink: (node: NodeView) => void;
  onDetails: (node: NodeView) => void;
  onDownload: DownloadNodes;
  onOpen: (node: NodeView) => void;
  onTrash: (nodeIds: string[]) => void;
};

/** Returns a function that does what the user chose, or asks for more first. */
export function useRunAction(
  options: RunActionOptions,
): (action: NodeAction, nodes: NodeView[]) => void {
  const changeStar = useStarChange();
  const { cut } = useClipboard();
  const restoreNodes = useRestoreNodes();

  return (action, nodes) => {
    const [firstNode] = nodes;
    const nodeIds = nodes.map(({ id }) => id);

    if (!firstNode) {
      return;
    }

    switch (action) {
      case 'open':
        options.onOpen(firstNode);
        break;

      case 'details':
        options.onDetails(firstNode);
        break;

      case 'download':
        options.onChange(options.onDownload(nodes));
        break;

      case 'star':
      case 'unstar':
        options.onChange(
          changeStar({ isStarred: action === 'star', nodeId: firstNode.id }),
        );
        break;

      case 'copyLink':
        options.onCopyLink(firstNode);
        break;

      case 'cut':
        cut(nodes);
        break;

      case 'trash':
        options.onTrash(nodeIds);
        break;

      case 'restore':
        options.onChange(restoreNodes.mutateAsync(nodeIds));
        break;

      default:
        options.onAsk({ action, nodes });
        break;
    }
  };
}
