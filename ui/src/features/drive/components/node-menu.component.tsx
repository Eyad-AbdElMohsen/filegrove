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
import { ActionMenu } from '../../../common/components/action-menu.component.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useIsTrashChanging } from '../../trash/hooks/use-is-trash-changing.hook.js';
import { useIsStarChanging } from '../hooks/use-is-star-changing.hook.js';
import { useSession } from '../hooks/use-session.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import { getNodeActions } from '../utilities/get-node-actions.utility.js';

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
}: {
  label: string;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
}): ReactElement | null {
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
