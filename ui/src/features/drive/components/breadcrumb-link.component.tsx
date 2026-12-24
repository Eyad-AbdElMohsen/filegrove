import { useRef } from 'react';
import type { ReactElement } from 'react';
import { isTextDropItem, useDrop } from 'react-aria-components';
import { Button } from '../../../common/components/button.component.js';
import type { NodeDrag } from '../types/node-drag.type.js';
import { readDroppedIds } from '../utilities/read-dropped-ids.utility.js';
import styles from './breadcrumbs.module.css';

/** A folder above the open one. Items can be dropped on it. */
export function BreadcrumbLink({
  drag,
  folderId,
  name,
  onPress,
}: {
  drag: NodeDrag | undefined;
  folderId: string | null;
  name: string;
  onPress: () => void;
}): ReactElement {
  // During a drag with the keyboard, the focus moves between such buttons.
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { dropProps, isDropTarget } = useDrop({
    isDisabled: !drag,
    ref: buttonRef,
    getDropOperation: (types) =>
      drag && types.has(drag.dragType) ? 'move' : 'cancel',
    onDrop: ({ items }) => {
      if (drag) {
        void readDroppedIds(items.filter(isTextDropItem), drag.dragType).then(
          (nodeIds) => {
            drag.moveNodes(nodeIds, folderId);
          },
        );
      }
    },
  });

  return (
    <div
      {...dropProps}
      className={styles.link}
      data-drop-target={isDropTarget || undefined}
    >
      <Button variant="quiet" onPress={onPress} ref={buttonRef}>
        <bdi className={styles.name}>{name}</bdi>
      </Button>
    </div>
  );
}
