import type { NodeView } from '@filegrove/sdk';
import type { ReactElement } from 'react';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { Button } from '../../../shared/ui/button.js';
import { useAllowedActions } from '../../file-list/index.js';
import { useMembers } from '../../sharing/index.js';
import styles from './details-drawer.module.css';

type AccessListProps = {
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
};

/** Who can open the item, for those who may share it. */
export function AccessList({
  node,
  onAction,
}: AccessListProps): ReactElement | null {
  const canShare = useAllowedActions([node]).some(
    ({ action }) => action === 'share',
  );

  return canShare ? <Members node={node} onAction={onAction} /> : null;
}

function Members({ node, onAction }: AccessListProps): ReactElement {
  const { messages } = useFilegrove();
  const { data: members } = useMembers(node.id);

  return (
    <section className={styles.access}>
      <h3>{messages.people}</h3>
      <ul className={styles.members}>
        {members?.map(({ name, userId }) => (
          <li className={styles.member} key={userId}>
            <span aria-hidden="true" className={styles.avatar}>
              {name.slice(0, 1).toUpperCase()}
            </span>
            <bdi>{name}</bdi>
          </li>
        ))}
      </ul>
      <Button
        onPress={() => {
          onAction('share', [node]);
        }}
      >
        {messages.manageAccess}
      </Button>
    </section>
  );
}
