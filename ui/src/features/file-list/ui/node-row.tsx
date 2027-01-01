import type { NodeView } from '@filegrove/sdk';
import { GripVertical } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button, Cell, Row } from 'react-aria-components';
import { useFilegrove } from '../../../shared/hooks/use-filegrove.js';
import type { NodeAction, NodeColumn } from '../../../shared/types.js';
import { Checkbox } from '../../../shared/ui/checkbox.js';
import { useIsCut } from '../../clipboard/index.js';
import { NodeProperty, getNodeActions } from '../../items/index.js';
import { NodeMenu } from './node-menu.js';
import { NodeName } from './node-name.js';
import { QuickActions } from './quick-actions.js';
import styles from './node-table.module.css';

type NodeRowProps = {
  columns: NodeColumn[];
  node: NodeView;
  onAction: (action: NodeAction, nodes: NodeView[]) => void;
  onOpen: (node: NodeView) => void;
  userId: string;
};

export function NodeRow({
  columns,
  node,
  onAction,
  onOpen,
  userId,
}: NodeRowProps): ReactElement {
  return (
    <Row
      className={styles.row}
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
      <Cell className={styles.cell}>
        <div className={styles.check}>
          <Checkbox slot="selection" />
        </div>
      </Cell>
      {columns.flatMap((column) => [
        <Cell className={styles.cell} key={column}>
          {column === 'name' ? (
            <NodeName hasDetails={columns.length === 1} node={node} />
          ) : (
            <NodeProperty column={column} node={node} userId={userId} />
          )}
        </Cell>,
        // A narrow list has no room for the buttons beside the name.
        column === 'name' && columns.length > 2 && (
          <Cell className={styles.quickCell} key="quick">
            <QuickActions node={node} onAction={onAction} />
          </Cell>
        ),
      ])}
      <Cell className={styles.menuCell}>
        <RowTools node={node} onAction={onAction} />
      </Cell>
    </Row>
  );
}

/** What the user can do with the item, at the end of its row. */
function RowTools({
  node,
  onAction,
}: Pick<NodeRowProps, 'node' | 'onAction'>): ReactElement {
  const { messages } = useFilegrove();

  return (
    <>
      {/* The keyboard drags with this. */}
      <Button className={styles.dragHandle} slot="drag">
        <GripVertical />
      </Button>
      <NodeMenu
        label={messages.actionsLabel(node.name)}
        nodes={[node]}
        onAction={onAction}
      />
    </>
  );
}
