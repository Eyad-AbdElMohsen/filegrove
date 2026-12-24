import {
  EllipsisVertical,
  FolderOpen,
  FolderPlus,
  Move,
  Pencil,
  Star,
  StarOff,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Menu, MenuItem, MenuTrigger, Popover } from 'react-aria-components';
import type { Schemas } from '../../../api/types/api-client.type.js';
import { IconButton } from '../../../common/components/icon-button.component.js';
import { useFilegrove } from '../../../common/hooks/use-filegrove.hook.js';
import { useIsStarChanging } from '../hooks/use-is-star-changing.hook.js';
import type { NodeAction } from '../types/node-action.type.js';
import { getNodeActions } from '../utilities/get-node-actions.utility.js';
import styles from './node-menu.module.css';

const ACTION_ICONS: Record<NodeAction, LucideIcon> = {
  open: FolderOpen,
  star: Star,
  unstar: StarOff,
  rename: Pencil,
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
  nodes: Schemas['NodeViewResponseDto'][];
  onAction: (
    action: NodeAction,
    nodes: Schemas['NodeViewResponseDto'][],
  ) => void;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const actions = getNodeActions(nodes);
  const isStarChanging = useIsStarChanging(nodes);

  if (actions.length === 0) {
    return null;
  }

  return (
    <MenuTrigger>
      <IconButton icon={EllipsisVertical} label={label} />
      <Popover className={styles.popover} placement="bottom end">
        <Menu className={styles.menu}>
          {actions.map((action) => {
            const Icon = ACTION_ICONS[action];

            return (
              <MenuItem
                className={styles.item}
                isDisabled={
                  (action === 'star' || action === 'unstar') && isStarChanging
                }
                key={action}
                onAction={() => {
                  onAction(action, nodes);
                }}
                textValue={messages.actions[action]}
              >
                <Icon className={styles.icon} />
                {messages.actions[action]}
              </MenuItem>
            );
          })}
        </Menu>
      </Popover>
    </MenuTrigger>
  );
}
