import { EllipsisVertical, FolderOpen, Star, StarOff } from 'lucide-react';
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
};

/** What the user can do with one item. Shows nothing when that is nothing. */
export function NodeMenu({
  node,
  onAction,
}: {
  node: Schemas['NodeViewResponseDto'];
  onAction: (action: NodeAction, node: Schemas['NodeViewResponseDto']) => void;
}): ReactElement | null {
  const { messages } = useFilegrove();
  const actions = getNodeActions(node);
  const isStarChanging = useIsStarChanging(node.id);

  if (actions.length === 0) {
    return null;
  }

  return (
    <MenuTrigger>
      <IconButton
        icon={EllipsisVertical}
        label={messages.actionsLabel(node.name)}
      />
      <Popover className={styles.popover} placement="bottom end">
        <Menu className={styles.menu}>
          {actions.map((action) => {
            const Icon = ACTION_ICONS[action];

            return (
              <MenuItem
                className={styles.item}
                isDisabled={action !== 'open' && isStarChanging}
                key={action}
                onAction={() => {
                  onAction(action, node);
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
