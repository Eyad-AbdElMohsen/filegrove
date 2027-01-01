import type { NodeView } from '@filegrove/sdk';
import {
  ArchiveRestore,
  Download,
  EllipsisVertical,
  Eye,
  FolderPlus,
  LogOut,
  Move,
  Pencil,
  Replace,
  Star,
  StarOff,
  Trash2,
  Undo2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import { useSession } from '../../../shared/hooks/use-session.js';
import type { NodeAction } from '../../../shared/types.js';
import { ActionMenu } from '../../../shared/ui/action-menu.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { getNodeActions } from '../../items/index.js';
import { useIsStarChanging } from '../../star/index.js';
import { useIsTrashChanging } from '../../trash/index.js';

type NodeMenuProps = {
  label: string;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
};

const ACTION_ICONS: Record<NodeAction, LucideIcon> = {
  open: Eye,
  share: UserPlus,
  offer: UserCheck,
  trash: Trash2,
  restore: ArchiveRestore,
  delete: Trash2,
  remove: Undo2,
  leave: LogOut,
  download: Download,
  star: Star,
  unstar: StarOff,
  rename: Pencil,
  replace: Replace,
  move: Move,
  group: FolderPlus,
};

/** What the user can do with the items. Shows nothing when that is nothing. */
export function NodeMenu({
  label,
  nodes,
  onAction,
}: NodeMenuProps): ReactElement | null {
  const { messages } = useFilegrove();
  const { data: session } = useSession();
  // Without a search there is nobody to offer an item to.
  const actions = getNodeActions(nodes).filter(
    (action) => action !== 'offer' || session?.canSearchUsers,
  );
  const isStarChanging = useIsStarChanging(nodes);
  const isTrashChanging = useIsTrashChanging(nodes);

  if (actions.length === 0) {
    return null;
  }

  return (
    <ActionMenu
      actions={actions.map((action) => ({
        icon: ACTION_ICONS[action],
        isDisabled:
          isTrashChanging ||
          (isStarChanging && (action === 'star' || action === 'unstar')),
        label: messages.actions[action],
        onAction: () => {
          onAction(action, nodes);
        },
      }))}
    >
      <IconButton icon={EllipsisVertical} label={label} />
    </ActionMenu>
  );
}
