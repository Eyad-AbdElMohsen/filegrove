import type { NodeView } from '@filegrove/sdk';
import type { FilegroveLocation, NodeAction } from '../../../shared/types.js';
import type { DownloadNodes } from '../../downloads/index.js';
import type { OpenPreview } from '../../preview/index.js';
import { useCopyLink } from '../../sharing/index.js';
import { useRecentTrash } from '../../trash/index.js';
import type { RecentTrash } from '../../trash/index.js';
import type { OpenDialog } from '../types.js';
import { getHomeSection } from '../utils/get-home-section.js';
import { useDetailsNode } from './use-details-node.js';
import type { DetailsNode } from './use-details-node.js';
import { useFilePreview } from './use-file-preview.js';
import { useOpenDialog } from './use-open-dialog.js';
import { useRunAction } from './use-run-action.js';

type ItemActionsOptions = {
  hasLostAccess: boolean;
  nodes: NodeView[] | undefined;
  onChange: (change: Promise<unknown>) => void;
  onDownload: DownloadNodes;
  onNavigate: (location: FilegroveLocation) => void;
  selectedNodes: NodeView[];
};

export type ItemActions = {
  closeDialog: () => void;
  closePreview: () => void;

  /** The drawer beside the items. */
  details: DetailsNode;
  dialog: OpenDialog | null;

  /** For a moment after a link was copied. */
  isLinkCopied: boolean;
  preview: OpenPreview | null;
  runAction: (action: NodeAction, nodes: NodeView[]) => void;
  trash: RecentTrash;
};

/** What the user does with the items of a place, and what that has opened. */
export function useItemActions({
  hasLostAccess,
  nodes,
  onChange,
  onDownload,
  onNavigate,
  selectedNodes,
}: ItemActionsOptions): ItemActions {
  const { ask, closeDialog, dialog } = useOpenDialog();
  const details = useDetailsNode(nodes, selectedNodes);
  const { copyLink, isCopied } = useCopyLink();
  const filePreview = useFilePreview(nodes, hasLostAccess);
  const trash = useRecentTrash(onChange);

  function open(node: NodeView): void {
    if (node.type === 'folder') {
      onNavigate({ section: getHomeSection(node), folderId: node.id });
    } else {
      filePreview.openPreview(node.id);
    }
  }

  async function copyOrAsk(node: NodeView): Promise<void> {
    if (!(await copyLink(node.id))) {
      ask({ action: 'copyLink', nodes: [node] });
    }
  }

  return {
    closeDialog,
    closePreview: filePreview.closePreview,
    details,
    dialog,
    isLinkCopied: isCopied,
    preview: filePreview.preview,
    runAction: useRunAction({
      onAsk: ask,
      onChange,
      onCopyLink: (node) => {
        onChange(copyOrAsk(node));
      },
      onDetails: details.open,
      onDownload,
      onOpen: open,
      onTrash: trash.moveToTrash,
    }),
    trash,
  };
}
