import type { NodeView } from '@filegrove/sdk';
import { X } from 'lucide-react';
import { Fragment } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { useAnimatedClose } from '../../../shared/hooks/use-animated-close.js';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { IconButton } from '../../../shared/ui/icon-button.js';
import { ItemIcon } from '../../items/index.js';
import { AccessList } from './access-list.js';
import styles from './details-drawer.module.css';
import { DetailsList } from './details-list.js';
import { DrawerActions } from './drawer-actions.js';

type DetailsDrawerProps = {
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onClose: () => void;
  userId: string;
};

/** What there is to know about one item, beside the list that stays usable. */
export function DetailsDrawer({
  node,
  onAction,
  onClose,
  userId,
}: DetailsDrawerProps): ReactElement {
  const { focusDrive, messages } = useFilegrove();

  const { panelRef, isClosing, close } = useAnimatedClose<HTMLElement>(() => {
    // The button that has the focus goes away.
    focusDrive();
    onClose();
  });

  function closeOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
    }
  }

  return (
    <aside
      aria-label={messages.detailsOf(node.name)}
      className={styles.drawer}
      data-closing={isClosing || undefined}
      onKeyDown={closeOnEscape}
      ref={panelRef}
    >
      {/* What was loaded for one item is not shown for the next. */}
      <Fragment key={node.id}>
        <header className={styles.header}>
          <bdi className={styles.name}>{node.name}</bdi>
          <IconButton icon={X} label={messages.closeDetails} onPress={close} />
        </header>
        <div className={styles.picture}>
          <ItemIcon node={node} />
        </div>
        <DrawerActions node={node} onAction={onAction} />
        <DetailsList node={node} userId={userId} />
        <AccessList node={node} onAction={onAction} />
      </Fragment>
    </aside>
  );
}
