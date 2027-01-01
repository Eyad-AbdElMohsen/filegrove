import type { NodeView } from '@filegrove/sdk';
import {
  ArchiveRestore,
  Download,
  Eye,
  FolderPlus,
  Link,
  Info,
  LogOut,
  Move,
  Pencil,
  Replace,
  Scissors,
  Star,
  StarOff,
  Trash2,
  Undo2,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Messages } from '../../../messages/types.js';
import type { NodeAction } from '../../../shared/types.js';
import type { ActionItem } from '../../../shared/ui/action-items.js';
import type { AllowedAction } from '../hooks/use-allowed-actions.js';

type ActionItemsOptions = {
  allowedActions: AllowedAction[];
  messages: Messages;
  nodes: NodeView[];
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
};

const ACTION_ICONS: Record<NodeAction, LucideIcon> = {
  open: Eye,
  details: Info,
  share: UserPlus,
  copyLink: Link,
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
  cut: Scissors,
  group: FolderPlus,
};

/** Gives the actions of items their pictures and texts for a menu. */
export function createActionItems({
  allowedActions,
  messages,
  nodes,
  onAction,
}: ActionItemsOptions): ActionItem[] {
  return allowedActions.map(({ action, isDisabled }) => ({
    icon: ACTION_ICONS[action],
    isDisabled,
    label: messages.actions[action],
    onAction: () => {
      onAction(action, nodes);
    },
  }));
}
