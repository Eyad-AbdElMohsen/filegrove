import type { ReactElement } from 'react';
import { Button } from '../../../shared/ui/button.js';
import { useFolderDrop } from '../../drag-drop/index.js';
import type { NodeDrag } from '../../drag-drop/index.js';
import styles from './breadcrumbs.module.css';

type BreadcrumbLinkProps = {
  drag: NodeDrag | undefined;
  folderId: string | null;
  name: string;
  onPress: () => void;
};

/** A folder above the open one. Items can be dropped on it. */
export function BreadcrumbLink({
  drag,
  folderId,
  name,
  onPress,
}: BreadcrumbLinkProps): ReactElement {
  const { buttonRef, dropProps, isDropTarget } = useFolderDrop({
    drag,
    folderId,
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
