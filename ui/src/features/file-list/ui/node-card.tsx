import type { NodeView } from '@filegrove/sdk';
import { GripVertical, Star } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button, GridListItem } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction } from '../../../shared/types.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { useIsCut } from '../../clipboard/index.js';
import { ItemIcon, NodeProperty, getNodeActions } from '../../items/index.js';
import { NodeMenu } from './node-menu.js';
import { QuickActions } from './quick-actions.js';
import styles from './node-grid.module.css';

type NodeCardProps = {
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onOpen: (node: NodeView) => void;
};

export function NodeCard({
  node,
  onAction,
  onOpen,
}: NodeCardProps): ReactElement {
  return (
    <GridListItem
      className={styles.card}
      data-cut={useIsCut(node) || undefined}
      id={node.id}
      onAction={
        getNodeActions([node]).includes('open')
          ? () => {
              onOpen(node);
            }
          : undefined
      }
      textValue={node.name}
    >
      <div className={styles.preview}>
        <div className={styles.check}>
          <Checkbox slot="selection" />
        </div>
        <Button className={styles.dragHandle} slot="drag">
          <GripVertical />
        </Button>
        <ItemIcon node={node} />
        <div className={styles.quick}>
          <QuickActions isShort node={node} onAction={onAction} />
        </div>
      </div>
      <CardFooter node={node} onAction={onAction} />
    </GridListItem>
  );
}

/** The name of the item and its menu, below the picture. */
function CardFooter({
  node,
  onAction,
}: Pick<NodeCardProps, 'node' | 'onAction'>): ReactElement {
  const { messages } = useFilegrove();

  return (
    <div className={styles.footer}>
      <div className={styles.lines}>
        <bdi className={styles.name} title={node.name}>
          {node.name}
        </bdi>
        <CardDetails node={node} />
      </div>
      <NodeMenu
        label={messages.actionsLabel(node.name)}
        nodes={[node]}
        onAction={onAction}
      />
    </div>
  );
}

function CardDetails({ node }: { node: NodeView }): ReactElement {
  const { messages } = useFilegrove();

  return (
    <span className={styles.details}>
      {node.isStarred && (
        <Star
          aria-label={messages.isStarred}
          className={styles.star}
          role="img"
        />
      )}
      <NodeProperty column="updatedAt" node={node} />
      {node.type === 'file' && <NodeProperty column="size" node={node} />}
    </span>
  );
}
